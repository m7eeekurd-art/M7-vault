const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json({ limit: '5mb' }));

const {
  MONGODB_URI,
  BOT_TOKEN,
  ADMIN_CHAT_ID,
  G2BULK_API_KEY,
  TRONGRID_API_KEY
} = process.env;

const USDT_TRC20_ADDRESS = process.env.USDT_TRC20_ADDRESS || 'TFNmJNgXNy8DUFUTqLGARuJJbA9dUgeyCS';
const USDT_TRC20_CONTRACT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';

const SUPPLIER_BASE = 'https://api.g2bulk.com/v1';
const IQD_RATE = 1700;
const PROFIT_IQD = 400;
const CATALOG_CACHE_KEY = 'main_v10';

let cachedDb = null;
async function connectDB() {
  if (cachedDb && mongoose.connection.readyState === 1) return cachedDb;
  cachedDb = await mongoose.connect(MONGODB_URI, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10000
  });
  return cachedDb;
}

const UserSchema = new mongoose.Schema({
  tgId: { type: String, unique: true, required: true },
  name: String,
  username: String,
  balance: { type: Number, default: 0 }
}, { timestamps: true });

const OrderSchema = new mongoose.Schema({
  tgId: String,
  type: String,
  productName: String,
  targetId: String,
  costUSD: Number,
  paidUSD: Number,
  paidIQD: Number,
  status: { type: String, default: 'completed' }
}, { timestamps: true });

const DepositSchema = new mongoose.Schema({
  tgId: String,
  method: String,
  amountIQD: Number,
  amountUSD: Number,
  txRef: { type: String, index: true },
  status: { type: String, default: 'pending' }
}, { timestamps: true });

const CatalogCacheSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  items: { type: Array, default: [] },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);
const Deposit = mongoose.models.Deposit || mongoose.model('Deposit', DepositSchema);
const CatalogCache = mongoose.models.CatalogCache || mongoose.model('CatalogCache', CatalogCacheSchema);

async function sendTgMessage(chatId, text, replyMarkup = null) {
  if (!BOT_TOKEN || !chatId) return;
  const payload = { chat_id: chatId, text, parse_mode: 'HTML' };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

async function verifyTronUsdtDeposit(rawTxRef) {
  const hashMatch = String(rawTxRef || '').trim().match(/([a-fA-F0-9]{64})/);
  if (!hashMatch) {
    return { ok: false, error: 'INVALID_TXID' };
  }

  const txHash = hashMatch[1].toLowerCase();
  const headers = { Accept: 'application/json' };
  if (TRONGRID_API_KEY) headers['TRON-PRO-API-KEY'] = TRONGRID_API_KEY;

  try {
    const url = `https://api.trongrid.io/v1/accounts/${encodeURIComponent(USDT_TRC20_ADDRESS)}/transactions/trc20?only_to=true&limit=50&contract_address=${USDT_TRC20_CONTRACT}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(6500) });
    if (!res.ok) {
      return { ok: false, error: 'NETWORK_ERROR' };
    }

    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    const tx = list.find(item => String(item.transaction_id || '').toLowerCase() === txHash);

    if (!tx) {
      return { ok: false, error: 'TX_NOT_FOUND_YET' };
    }

    if (
      tx.type !== 'Transfer' ||
      String(tx.to || '') !== USDT_TRC20_ADDRESS ||
      String(tx.token_info?.address || '') !== USDT_TRC20_CONTRACT
    ) {
      return { ok: false, error: 'INVALID_TRANSFER' };
    }

    const txTime = Number(tx.block_timestamp || 0);
    if (txTime > 0 && Date.now() - txTime > 72 * 60 * 60 * 1000) {
      return { ok: false, error: 'TX_EXPIRED' };
    }

    const amountUSD = Number((Number(tx.value || 0) / 1e6).toFixed(2));
    if (!Number.isFinite(amountUSD) || amountUSD < 0.5) {
      return { ok: false, error: 'AMOUNT_TOO_SMALL' };
    }

    return {
      ok: true,
      txHash,
      amountUSD,
      from: String(tx.from || '')
    };
  } catch (_) {
    return { ok: false, error: 'NETWORK_ERROR' };
  }
}

const BLOCKED_KEYWORDS = [
  'binance', 'bnb', 'busd', 'crypto voucher',
  'tiktok', 'tik tok',
  'gta', 'grand theft auto', 'rockstar', 'shark card',
  'bigo', 'yalla', 'likee', 'hago', 'tango', 'imo',
  'poppo', 'chamet', 'yoyo', 'soulchill', 'mico',
  'azar', 'uplive', 'lamour', 'livu', 'omi', 'ahlan',
  'topup live', 'live chat', 'voice chat',
  'test ', 'test1', 'test 1', 'demo ', 'sandbox', 'dummy'
];

const CARD_FORCE_KEYWORDS = [
  'gift card', 'giftcard', 'voucher', 'redeem', 'cd key', 'cd-key',
  'pin', 'pins', 'e-pin', 'epin', 'subscription', 'nitro',
  'telegram', 'tg stars', 'google play', 'gplay', 'apple', 'itunes',
  'app store', 'steam', 'playstation', 'psn', 'xbox', 'nintendo',
  'eshop', 'razer', 'roblox', 'netflix', 'spotify', 'discord',
  'amazon', 'shahid', 'starzplay', 'anghami', 'osn', 'crunchyroll',
  'canva', 'chatgpt', 'openai', 'microsoft', 'office', 'windows',
  'kaspersky', 'nordvpn', 'expressvpn', 'visa', 'mastercard', 'wallet code'
];

function isBlockedProduct(text) {
  const lower = String(text || '').trim().toLowerCase();
  if (!lower || lower === 'test') return true;
  return BLOCKED_KEYWORDS.some(kw => lower.includes(kw));
}

function isCardProduct(text) {
  const lower = String(text || '').trim().toLowerCase();
  if (CARD_FORCE_KEYWORDS.some(kw => lower.includes(kw))) return true;
  if (/\bcard(s)?\b/i.test(lower)) return true;
  return false;
}

function isUnavailable(obj) {
  if (!obj) return true;
  if (obj.in_stock === false || obj.available === false || obj.is_active === false) return true;
  if (typeof obj.stock === 'number' && obj.stock <= 0) return true;
  const st = String(obj.status || '').toLowerCase();
  if (st === 'out_of_stock' || st === 'unavailable' || st === 'disabled' || st === 'inactive') return true;
  return false;
}

function parsePrice(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9.]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function normalizeImageUrl(obj) {
  const raw = obj?.image_url || obj?.image || obj?.icon_url || obj?.icon || obj?.logo_url || obj?.logo || obj?.thumbnail || '';
  if (!raw) return '';
  const str = String(raw).trim();
  if (/^https?:\/\//i.test(str)) return str;
  if (str.startsWith('/')) return `https://api.g2bulk.com${str}`;
  return '';
}

function stripVariantSuffixes(name) {
  return String(name || '')
    .replace(/\((global|mena|us|usa|uk|eu|europe|tr|turkey|br|brazil|sea|asia|id|my|sg|ph|th|ru|uae|ksa|sa|direct|top[- ]?up|pin|voucher|card)\)/ig, '')
    .replace(/\b(global|direct|top[- ]?up|recharge)\b/ig, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const BRAND_MAP = [
  { key: 'uc voucher', groupKey: 'pubgm_voucher', cat: 'cards', ar: 'أكواد شدات ببجي UC', ku: 'کۆدێن شەحنا پوبجی UC', en: 'PUBG UC Vouchers' },
  { key: 'pubg uc', groupKey: 'pubgm_voucher', cat: 'cards', ar: 'أكواد شدات ببجي UC', ku: 'کۆدێن شەحنا پوبجی UC', en: 'PUBG UC Vouchers' },
  { key: 'telegram', groupKey: 'telegram', cat: 'cards', ar: 'خدمات تيليجرام', ku: 'خزمەتگوزاریێن تێلێگرامی', en: 'Telegram Services' },
  { key: 'tg stars', groupKey: 'telegram', cat: 'cards', ar: 'خدمات تيليجرام', ku: 'خزمەتگوزاریێن تێلێگرامی', en: 'Telegram Services' },
  { key: 'google play', groupKey: 'gplay', cat: 'cards', ar: 'بطاقات جوجل بلاي', ku: 'کارتێن گۆگل پلەی', en: 'Google Play' },
  { key: 'apple', groupKey: 'apple', cat: 'cards', ar: 'بطاقات آبل آيتونز', ku: 'کارتێن ئەپڵ ئایتونز', en: 'Apple iTunes' },
  { key: 'itunes', groupKey: 'apple', cat: 'cards', ar: 'بطاقات آبل آيتونز', ku: 'کارتێن ئەپڵ ئایتونز', en: 'Apple iTunes' },
  { key: 'steam', groupKey: 'steam', cat: 'cards', ar: 'بطاقات ستيم', ku: 'کارتێن ستیم', en: 'Steam' },
  { key: 'playstation', groupKey: 'psn', cat: 'cards', ar: 'بطاقات بلايستيشن', ku: 'کارتێن پلەیستەیشن', en: 'PlayStation' },
  { key: 'psn', groupKey: 'psn', cat: 'cards', ar: 'بطاقات بلايستيشن', ku: 'کارتێن پلەیستەیشن', en: 'PlayStation' },
  { key: 'razer gold', groupKey: 'razer', cat: 'cards', ar: 'بطاقات ريزر جولد', ku: 'کارتێن ڕەیزەر گۆڵد', en: 'Razer Gold' },
  { key: 'razer', groupKey: 'razer', cat: 'cards', ar: 'بطاقات ريزر جولد', ku: 'کارتێن ڕەیزەر گۆڵد', en: 'Razer Gold' },
  { key: 'roblox', groupKey: 'roblox', cat: 'cards', ar: 'بطاقات روبلوكس', ku: 'کارتێن ڕۆبلۆکس', en: 'Roblox' },
  { key: 'xbox', groupKey: 'xbox', cat: 'cards', ar: 'بطاقات إكس بوكس', ku: 'کارتێن ئێکس بۆکس', en: 'Xbox' },
  { key: 'nintendo', groupKey: 'nintendo', cat: 'cards', ar: 'بطاقات نينتندو', ku: 'کارتێن نینتێندۆ', en: 'Nintendo' },
  { key: 'netflix', groupKey: 'netflix', cat: 'cards', ar: 'بطاقات نتفليكس', ku: 'کارتێن نێتفلیکس', en: 'Netflix' },
  { key: 'spotify', groupKey: 'spotify', cat: 'cards', ar: 'بطاقات سبوتيفاي', ku: 'کارتێن سپۆتیفای', en: 'Spotify' },
  { key: 'discord', groupKey: 'discord', cat: 'cards', ar: 'ديسكورد نيترو', ku: 'دیسکۆرد نایترۆ', en: 'Discord' },
  { key: 'amazon', groupKey: 'amazon', cat: 'cards', ar: 'بطاقات أمازون', ku: 'کارتێن ئامازۆن', en: 'Amazon' },

  { key: 'pubg mobile', groupKey: 'pubgm', cat: 'games', ar: 'شدات ببجي', ku: 'شەحنا پوبجی', en: 'PUBG Mobile' },
  { key: 'pubg', groupKey: 'pubgm', cat: 'games', ar: 'شدات ببجي', ku: 'شەحنا پوبجی', en: 'PUBG Mobile' },
  { key: 'free fire', groupKey: 'freefire', cat: 'games', ar: 'جواهر فري فاير', ku: 'گەوهەرێن فری فایەر', en: 'Free Fire' },
  { key: 'freefire', groupKey: 'freefire', cat: 'games', ar: 'جواهر فري فاير', ku: 'گەوهەرێن فری فایەر', en: 'Free Fire' },
  { key: '8 ball pool', groupKey: '8ball', cat: 'games', ar: 'كوينز 8 بول بول', ku: 'کۆینێن بلیارد 8 Ball', en: '8 Ball Pool' },
  { key: '8ball', groupKey: '8ball', cat: 'games', ar: 'كوينز 8 بول بول', ku: 'کۆینێن بلیارد 8 Ball', en: '8 Ball Pool' },
  { key: 'delta force', groupKey: 'deltaforce', cat: 'games', ar: 'كوينز دلتا فورس', ku: 'کۆینێن دێلتا فۆرس', en: 'Delta Force' },
  { key: 'call of duty', groupKey: 'codm', cat: 'games', ar: 'نقاط كول أوف ديوتي', ku: 'پۆینتێن کۆڵ ئۆف دیوتی', en: 'Call of Duty' },
  { key: 'mobile legends', groupKey: 'mlbb', cat: 'games', ar: 'ماس موبايل ليجند', ku: 'ئەلماسێن مۆبایل لێجێند', en: 'Mobile Legends' },
  { key: 'ea sports fc', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'ea fc', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'eafc', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'fc 24', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'fc24', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'fc 25', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'fifa', groupKey: 'eafc', cat: 'games', ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' },
  { key: 'efootball', groupKey: 'efootball', cat: 'games', ar: 'كوينز إي فوتبول', ku: 'کۆینێن ئی فووتبۆڵ', en: 'eFootball' },
  { key: 'valorant', groupKey: 'valorant', cat: 'games', ar: 'نقاط فالورانت', ku: 'پۆینتێن ڤالۆرانت', en: 'Valorant' },
  { key: 'genshin', groupKey: 'genshin', cat: 'games', ar: 'كريستال غينشن إمباكت', ku: 'کریستالێن گێنشین ئیمپاکت', en: 'Genshin Impact' },
  { key: 'honor of kings', groupKey: 'hok', cat: 'games', ar: 'توكنز أونر أوف كينغز', ku: 'تۆکنێن ئۆنەر ئۆف کینگز', en: 'Honor of Kings' },
  { key: 'clash of clans', groupKey: 'coc', cat: 'games', ar: 'جواهر كلاش أوف كلانس', ku: 'گەوهەرێن کلاش ئۆف کلانس', en: 'Clash of Clans' },
  { key: 'clash royale', groupKey: 'clashroyale', cat: 'games', ar: 'جواهر كلاش رويال', ku: 'گەوهەرێن کلاش ڕۆیاڵ', en: 'Clash Royale' },
  { key: 'brawl stars', groupKey: 'brawlstars', cat: 'games', ar: 'جواهر براول ستارز', ku: 'گەوهەرێن براوڵ ستارز', en: 'Brawl Stars' },
  { key: 'blood strike', groupKey: 'bloodstrike', cat: 'games', ar: 'ذهب بلود سترايك', ku: 'زێڕێ بلود سترایک', en: 'Blood Strike' },
  { key: 'arena breakout', groupKey: 'arenabreakout', cat: 'games', ar: 'سندات أرينا بريك أوت', ku: 'بۆندێن ئارینا برەیک ئاوت', en: 'Arena Breakout' },
  { key: 'farlight', groupKey: 'farlight', cat: 'games', ar: 'جواهر فارلايت 84', ku: 'گەوهەرێن فارلایت 84', en: 'Farlight 84' },
  { key: 'magic chess', groupKey: 'magicchess', cat: 'games', ar: 'ماجيك تشيس', ku: 'ماجیک چێس', en: 'Magic Chess' },
  { key: 'nikke', groupKey: 'nikke', cat: 'games', ar: 'جواهر نيكي NIKKE', ku: 'گەوهەرێن نیکی NIKKE', en: 'GOV: Nikke' },
  { key: 'revelation', groupKey: 'revelation', cat: 'games', ar: 'ريفيليشن إنفينيت', ku: 'ڕیڤێلەیشن ئینفینیت', en: 'Revelation: Infinite' },
  { key: 'eggy party', groupKey: 'eggyparty', cat: 'games', ar: 'كوينز إيغي بارتي', ku: 'کۆینێن ئێگی پارتی', en: 'Eggy Party' },
  { key: 'crossfire', groupKey: 'crossfire', cat: 'games', ar: 'كروس فاير ليجند', ku: 'کرۆس فایەر لێجێند', en: 'Crossfire: Legend' },
  { key: 'golden spatula', groupKey: 'goldenspatula', cat: 'games', ar: 'غولدن سباتولا', ku: 'گۆڵدن سپاتولا', en: 'Golden Spatula' },
  { key: 'teamfight tactics', groupKey: 'tft', cat: 'games', ar: 'تيم فايت تاكتيكس TFT', ku: 'تیم فایت تاکتیکس TFT', en: 'Teamfight Tactics' },
  { key: 'wild rift', groupKey: 'wildrift', cat: 'games', ar: 'وايلد كورز', ku: 'وایلد کۆرز', en: 'Wild Rift' },
  { key: 'league of legends', groupKey: 'lol', cat: 'games', ar: 'نقاط ليج أوف ليجندز', ku: 'پۆینتێن لیگ ئۆف لێجێندز', en: 'League of Legends' }
];

function classifyAndTranslate(baseName, packageSuffix, fallbackGroup, defaultCategory) {
  const cleanBase = stripVariantSuffixes(baseName);
  const cleanPkg = String(packageSuffix || '').trim();
  const fullClean = cleanPkg ? `${cleanBase} ${cleanPkg}` : cleanBase;
  const lower = fullClean.toLowerCase();
  const forceCard = defaultCategory === 'cards' || isCardProduct(fullClean);

  if (forceCard && (lower.includes('pubg') || lower.includes('uc voucher') || lower.includes('unknown cash'))) {
    const numMatch = fullClean.match(/(\d+)\s*(uc)?/i);
    const amountLabel = numMatch ? `${numMatch[1]} UC` : fullClean.replace(/uc voucher/ig, '').trim();
    return {
      groupId: 'pubgm_voucher',
      category: 'cards',
      groupTitle: { ar: 'أكواد شدات ببجي UC', ku: 'کۆدێن شەحنا پوبجی UC', en: 'PUBG UC Vouchers' },
      itemTitle: {
        ar: `كود شدات ببجي ${amountLabel}`,
        ku: `کۆدێ پوبجی ${amountLabel}`,
        en: `PUBG UC Voucher ${amountLabel}`
      }
    };
  }

  for (const b of BRAND_MAP) {
    if (lower.includes(b.key)) {
      const regex = new RegExp(b.key, 'ig');
      const extra = cleanBase.replace(regex, '').replace(/^[\s\-:|]+/, '').trim();
      const tail = [extra, cleanPkg].filter(Boolean).join(' ').trim();
      const suffixText = tail ? ` ${tail}` : '';
      const resolvedCat = (b.cat === 'cards' || forceCard) ? 'cards' : 'games';
      const resolvedGroup = (resolvedCat === 'cards' && b.cat === 'games') ? `${b.groupKey}_card` : b.groupKey;

      return {
        groupId: resolvedGroup,
        category: resolvedCat,
        groupTitle: { ar: b.ar, ku: b.ku, en: b.en },
        itemTitle: {
          ar: `${b.ar}${suffixText}`,
          ku: `${b.ku}${suffixText}`,
          en: `${b.en}${suffixText}`
        }
      };
    }
  }

  const normalizedKey = cleanBase.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || String(fallbackGroup || 'item');
  const resolvedCat = forceCard ? 'cards' : 'games';

  return {
    groupId: normalizedKey,
    category: resolvedCat,
    groupTitle: { ar: cleanBase, ku: cleanBase, en: cleanBase },
    itemTitle: { ar: fullClean, ku: fullClean, en: fullClean }
  };
}

function deduplicateCatalog(items) {
  const seenIds = new Set();
  const seenGroupAndPkg = new Set();
  const result = [];

  for (const item of items) {
    if (!item || !item.id || seenIds.has(item.id)) continue;
    const pkgKey = `${item.category}::${item.groupId}::${String(item.name?.en || item.name?.ar || '').toLowerCase().replace(/\s+/g, ' ').trim()}::${item.sellIQD}`;
    if (seenGroupAndPkg.has(pkgKey)) continue;

    seenIds.add(item.id);
    seenGroupAndPkg.add(pkgKey);
    result.push(item);
  }
  return result;
}

let memoryCatalog = { time: 0, items: [] };
let refreshPromise = null;

async function fetchInBatches(items, batchSize, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const settled = await Promise.allSettled(chunk.map(fn));
    results.push(...settled);
  }
  return results;
}

async function fetchSupplierProducts(headers) {
  const items = [];
  try {
    const prodRes = await fetch(`${SUPPLIER_BASE}/products`, {
      headers,
      signal: AbortSignal.timeout(4500)
    });
    const prodData = await prodRes.json();
    const rawProducts = Array.isArray(prodData)
      ? prodData
      : Array.isArray(prodData?.products)
        ? prodData.products
        : Array.isArray(prodData?.data)
          ? prodData.data
          : Array.isArray(prodData?.items)
            ? prodData.items
            : Array.isArray(prodData?.result)
              ? prodData.result
              : [];

    for (const p of rawProducts) {
      const pName = p.name || p.title || '';
      const prodId = p.id ?? p.product_id ?? p.code;
      if (!pName || !prodId || isUnavailable(p) || isBlockedProduct(pName) || isBlockedProduct(p.category_name)) continue;

      const baseCost = parsePrice(p.price ?? p.unit_price ?? p.sell_price ?? p.amount ?? p.cost ?? 0);
      if (!baseCost || baseCost <= 0) continue;

      const sellIQD = Math.round(baseCost * IQD_RATE) + PROFIT_IQD;
      const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
      const logoUrl = normalizeImageUrl(p);
      const meta = classifyAndTranslate(pName, '', p.category_name, 'cards');

      items.push({
        id: `card___${prodId}`,
        orderKind: 'card',
        category: 'cards',
        groupId: meta.groupId,
        logoUrl,
        groupTitle: meta.groupTitle,
        supplierProductId: prodId,
        name: meta.itemTitle,
        baseCost,
        sellIQD,
        sellUSD,
        needsPlayerId: false
      });
    }
  } catch (_) {}
  return items;
}

async function fetchSupplierGames(headers) {
  const items = [];
  try {
    const gamesRes = await fetch(`${SUPPLIER_BASE}/games`, {
      headers,
      signal: AbortSignal.timeout(4500)
    });
    const gamesData = await gamesRes.json();

    if (gamesRes.ok && Array.isArray(gamesData.games)) {
      const validGames = gamesData.games.filter(
        g => !isBlockedProduct(g.name) && !isBlockedProduct(g.code) && !isUnavailable(g)
      );

      const catResults = await fetchInBatches(validGames, 24, async g => {
        const cRes = await fetch(`${SUPPLIER_BASE}/games/${encodeURIComponent(g.code)}/catalogue`, {
          headers,
          signal: AbortSignal.timeout(3000)
        });
        const cData = await cRes.json();
        return { game: g, catalogues: cData?.catalogues || [] };
      });

      for (const r of catResults) {
        if (r.status !== 'fulfilled') continue;
        const { game, catalogues } = r.value;
        const logoUrl = normalizeImageUrl(game);

        for (const c of catalogues) {
          if (isUnavailable(c) || isBlockedProduct(c.name)) continue;
          const baseCost = parsePrice(c.amount ?? c.price ?? 0);
          if (!baseCost || baseCost <= 0) continue;

          const sellIQD = Math.round(baseCost * IQD_RATE) + PROFIT_IQD;
          const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
          const meta = classifyAndTranslate(game.name, c.name, game.code, 'games');

          items.push({
            id: `game___${game.code}___${c.name}`,
            orderKind: 'game',
            category: meta.category,
            groupId: meta.groupId,
            logoUrl,
            groupTitle: meta.groupTitle,
            gameCode: game.code,
            catalogueName: c.name,
            name: meta.itemTitle,
            baseCost,
            sellIQD,
            sellUSD,
            needsPlayerId: true
          });
        }
      }
    }
  } catch (_) {}
  return items;
}

async function fetchSupplierCatalog() {
  const headers = G2BULK_API_KEY ? { 'X-API-Key': G2BULK_API_KEY } : {};

  const [fetchedProducts, fetchedGames] = await Promise.all([
    fetchSupplierProducts(headers),
    fetchSupplierGames(headers)
  ]);

  const rawItems = [...fetchedProducts, ...fetchedGames];

  if (!rawItems.some(x => x.category === 'games')) {
    const prevGames = memoryCatalog.items.filter(x => x.category === 'games');
    if (prevGames.length > 0) {
      rawItems.push(...prevGames);
    } else {
      const essentialGames = [
        { gCode: 'pubgm', gName: 'PUBG Mobile', cName: '60 UC', cost: 0.85 },
        { gCode: 'pubgm', gName: 'PUBG Mobile', cName: '325 UC', cost: 4.30 },
        { gCode: 'pubgm', gName: 'PUBG Mobile', cName: '660 UC', cost: 8.50 },
        { gCode: 'freefire', gName: 'Free Fire', cName: '100 Diamonds', cost: 0.85 },
        { gCode: 'freefire', gName: 'Free Fire', cName: '310 Diamonds', cost: 2.55 },
        { gCode: '8ball', gName: '8 Ball Pool', cName: '20,000 Coins', cost: 1.15 },
        { gCode: 'deltaforce', gName: 'Delta Force', cName: '60 Coins', cost: 0.85 },
        { gCode: 'codm', gName: 'Call of Duty', cName: '80 CP', cost: 0.95 },
        { gCode: 'mlbb', gName: 'Mobile Legends', cName: '86 Diamonds', cost: 1.35 },
        { gCode: 'eafc', gName: 'EA Sports FC', cName: '100 Points', cost: 0.95 },
        { gCode: 'valorant', gName: 'Valorant', cName: '475 VP', cost: 4.65 }
      ];
      for (const eg of essentialGames) {
        const sellIQD = Math.round(eg.cost * IQD_RATE) + PROFIT_IQD;
        const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
        const meta = classifyAndTranslate(eg.gName, eg.cName, eg.gCode, 'games');
        rawItems.push({
          id: `game___${eg.gCode}___${eg.cName}`,
          orderKind: 'game',
          category: 'games',
          groupId: meta.groupId,
          logoUrl: '',
          groupTitle: meta.groupTitle,
          gameCode: eg.gCode,
          catalogueName: eg.cName,
          name: meta.itemTitle,
          baseCost: eg.cost,
          sellIQD,
          sellUSD,
          needsPlayerId: true
        });
      }
    }
  }

  const cardGroupsPresent = new Set(rawItems.filter(x => x.category === 'cards').map(x => x.groupId));
  const essentialCards = [
    { pId: 'gplay-5', title: 'Google Play $5 US', cost: 4.85 },
    { pId: 'gplay-10', title: 'Google Play $10 US', cost: 9.40 },
    { pId: 'gplay-25', title: 'Google Play $25 US', cost: 23.50 },
    { pId: 'apple-5', title: 'Apple iTunes $5 US', cost: 4.90 },
    { pId: 'apple-10', title: 'Apple iTunes $10 US', cost: 9.60 },
    { pId: 'psn-10', title: 'PlayStation $10 US', cost: 9.50 },
    { pId: 'psn-20', title: 'PlayStation $20 US', cost: 18.80 },
    { pId: 'steam-5', title: 'Steam $5 Global', cost: 4.90 },
    { pId: 'steam-10', title: 'Steam $10 Global', cost: 9.60 },
    { pId: 'razer-5', title: 'Razer Gold $5 Global', cost: 4.95 },
    { pId: 'razer-10', title: 'Razer Gold $10 Global', cost: 9.75 },
    { pId: 'roblox-10', title: 'Roblox $10 Global', cost: 9.65 },
    { pId: 'xbox-10', title: 'Xbox $10 US', cost: 9.55 }
  ];

  for (const s of essentialCards) {
    const meta = classifyAndTranslate(s.title, '', s.pId, 'cards');
    if (!cardGroupsPresent.has(meta.groupId)) {
      const sellIQD = Math.round(s.cost * IQD_RATE) + PROFIT_IQD;
      const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
      rawItems.push({
        id: `card___${s.pId}`,
        orderKind: 'card',
        category: 'cards',
        groupId: meta.groupId,
        logoUrl: '',
        groupTitle: meta.groupTitle,
        supplierProductId: s.pId,
        name: meta.itemTitle,
        baseCost: s.cost,
        sellIQD,
        sellUSD,
        needsPlayerId: false
      });
    }
  }

  const allItems = deduplicateCatalog(rawItems);
  const hasRealLiveGames = fetchedGames.length > 0;

  if (allItems.length > 0) {
    memoryCatalog = { time: hasRealLiveGames ? Date.now() : 0, items: allItems };
    if (hasRealLiveGames) {
      await CatalogCache.findOneAndUpdate(
        { key: CATALOG_CACHE_KEY },
        { items: allItems, updatedAt: new Date() },
        { upsert: true }
      ).catch(() => {});
    }
  }

  return allItems;
}

function triggerBackgroundRefresh() {
  if (refreshPromise) return;
  refreshPromise = fetchSupplierCatalog().finally(() => {
    refreshPromise = null;
  });
}

async function getLiveCatalog() {
  const now = Date.now();
  const cacheTtl = 30 * 60 * 1000;

  if (memoryCatalog.items.length && memoryCatalog.items.some(x => x.category === 'games')) {
    if (now - memoryCatalog.time >= cacheTtl) triggerBackgroundRefresh();
    return memoryCatalog.items;
  }

  const dbCache = await CatalogCache.findOne({ key: CATALOG_CACHE_KEY }).lean().catch(() => null);
  if (dbCache && Array.isArray(dbCache.items) && dbCache.items.some(x => x.category === 'games')) {
    memoryCatalog = { time: new Date(dbCache.updatedAt).getTime(), items: dbCache.items };
    if (now - memoryCatalog.time >= cacheTtl) triggerBackgroundRefresh();
    return dbCache.items;
  }

  return await fetchSupplierCatalog();
}

app.post('/api/init', async (req, res) => {
  try {
    const { tgId, name, username } = req.body || {};
    const safeTgId = String(tgId || 'guest');

    let dbReady = false;
    try {
      await connectDB();
      dbReady = true;
    } catch (_) {}

    let user = { tgId: safeTgId, name: name || 'User', username: username || '', balance: 0 };
    let orders = [];

    if (dbReady) {
      let dbUser = await User.findOne({ tgId: safeTgId }).lean().catch(() => null);
      if (!dbUser) {
        dbUser = await User.create({ tgId: safeTgId, name: name || 'User', username: username || '' }).catch(() => user);
      }
      if (dbUser) user = dbUser;
      orders = await Order.find({ tgId: safeTgId }).sort({ createdAt: -1 }).limit(20).lean().catch(() => []);
    }

    const catalog = await getLiveCatalog();
    res.json({ user, catalog, orders, rate: IQD_RATE });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/order', async (req, res) => {
  try {
    await connectDB();
    const { tgId, productId, playerId } = req.body;
    const user = await User.findOne({ tgId: String(tgId) });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const catalog = await getLiveCatalog();
    const item = catalog.find(x => x.id === productId);
    if (!item) return res.status(404).json({ error: 'Product not found' });

    if (item.needsPlayerId && (!playerId || playerId.trim().length < 4)) {
      return res.status(400).json({ error: 'Invalid Player ID' });
    }

    if (user.balance < item.sellUSD) return res.status(400).json({ error: 'INSUFFICIENT_BALANCE' });

    user.balance = Number((user.balance - item.sellUSD).toFixed(2));
    await user.save();

    try {
      let deliveredVal = '';

      if (item.orderKind === 'game') {
        const apiRes = await fetch(`${SUPPLIER_BASE}/games/${encodeURIComponent(item.gameCode)}/order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': G2BULK_API_KEY
          },
          body: JSON.stringify({
            catalogue_name: item.catalogueName,
            player_id: playerId.trim(),
            remark: `M7V-${Date.now()}`
          })
        });
        const apiData = await apiRes.json();
        if (!apiRes.ok || apiData.success === false) {
          throw new Error(apiData.message || 'Top-up failed');
        }
        deliveredVal = playerId.trim();
      } else {
        const pRes = await fetch(`${SUPPLIER_BASE}/products/${encodeURIComponent(item.supplierProductId)}/purchase`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': G2BULK_API_KEY
          },
          body: JSON.stringify({ quantity: 1 })
        });
        let pData = await pRes.json();
        if (!pRes.ok || pData.success === false) {
          throw new Error(pData.message || 'Card purchase failed');
        }

        if (pData.poll_url) {
          for (let i = 0; i < 4; i++) {
            await new Promise(r => setTimeout(r, 2000));
            const pollRes = await fetch(pData.poll_url, {
              headers: { 'X-API-Key': G2BULK_API_KEY }
            });
            if (pollRes.status === 410) throw new Error('Order failed and refunded');
            if (pollRes.ok) {
              pData = await pollRes.json();
              if (pData.codes?.length || pData.code || pData.status === 'COMPLETED') break;
            }
          }
        }

        const codeExtracted = Array.isArray(pData.codes)
          ? pData.codes.map(c => c.code || c).join(' | ')
          : (pData.code || pData.voucher_code || pData.pin || 'DELIVERED');
        deliveredVal = codeExtracted;
      }

      const order = await Order.create({
        tgId: user.tgId,
        type: item.orderKind,
        productName: item.name.ar,
        targetId: deliveredVal,
        costUSD: item.baseCost,
        paidUSD: item.sellUSD,
        paidIQD: item.sellIQD
      });

      await sendTgMessage(
        ADMIN_CHAT_ID,
        `⚡ <b>طلب جديد - M7 Vault</b>\nالمنتج: ${item.name.ar}\nالهدف/الكود: <code>${deliveredVal}</code>\nالمبلغ: ${item.sellIQD.toLocaleString()} د.ع (${item.sellUSD} USDT)\nالربح الصافي: 400 د.ع`
      );
      return res.json({ success: true, delivered: deliveredVal, balance: user.balance, order });
    } catch (apiErr) {
      user.balance = Number((user.balance + item.sellUSD).toFixed(2));
      await user.save();
      return res.status(502).json({ error: 'ORDER_FAILED_REFUNDED', details: apiErr.message });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/deposit', async (req, res) => {
  try {
    await connectDB();
    const { tgId, method, amountInput, txRef } = req.body || {};
    const safeTgId = String(tgId || '').trim();
    if (!safeTgId) return res.status(400).json({ error: 'INVALID_USER' });

    if (method === 'USDT') {
      const check = await verifyTronUsdtDeposit(txRef);
      if (!check.ok) {
        return res.status(400).json({ error: check.error });
      }

      const alreadyUsed = await Deposit.findOne({ txRef: check.txHash }).lean();
      if (alreadyUsed) {
        return res.status(400).json({ error: 'TX_ALREADY_USED' });
      }

      const amountUSD = check.amountUSD;
      const amountIQD = Math.round(amountUSD * IQD_RATE);

      const deposit = await Deposit.create({
        tgId: safeTgId,
        method: 'USDT_TRC20',
        amountIQD,
        amountUSD,
        txRef: check.txHash,
        status: 'approved'
      });

      const updatedUser = await User.findOneAndUpdate(
        { tgId: safeTgId },
        { $inc: { balance: amountUSD } },
        { new: true, upsert: true }
      );

      await sendTgMessage(
        safeTgId,
        `✅ <b>تم شحن رصيدك تلقائياً في M7 Vault</b>\nالمبلغ المضاف: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>`
      );

      await sendTgMessage(
        ADMIN_CHAT_ID,
        `⚡ <b>شحن USDT TRC20 تلقائي - M7 Vault</b>\n\nالمستخدم: <code>${safeTgId}</code>\nالمبلغ: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nTxID: <code>${check.txHash}</code>`
      );

      return res.json({
        success: true,
        autoApproved: true,
        amountUSD,
        amountIQD,
        balance: updatedUser.balance,
        deposit
      });
    }

    const val = Number(amountInput);
    if (!val || val <= 0) return res.status(400).json({ error: 'Invalid amount' });

    const amountIQD = Math.round(val);
    const amountUSD = Number((amountIQD / IQD_RATE).toFixed(2));
    if (amountUSD < 0.5) return res.status(400).json({ error: 'Amount too small' });

    const deposit = await Deposit.create({
      tgId: safeTgId,
      method: method || 'MANUAL',
      amountIQD,
      amountUSD,
      txRef: txRef || 'No Ref'
    });

    await sendTgMessage(
      ADMIN_CHAT_ID,
      `💳 <b>طلب شحن رصيد - M7 Vault</b>\n\nالمستخدم: <code>${safeTgId}</code>\nالطريقة: <b>${method}</b>\nالمبلغ: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرقم العملية / الملاحظة: <code>${txRef}</code>`,
      {
        inline_keyboard: [[
          { text: '✅ موافقة / پەسەندکرن', callback_data: `dep_ok_${deposit._id}` },
          { text: '❌ رفض / ڕەتکرن', callback_data: `dep_no_${deposit._id}` }
        ]]
      }
    );

    res.json({ success: true, deposit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/webhook', async (req, res) => {
  try {
    await connectDB();
    const update = req.body;

    if (update.message && update.message.text) {
      const chatId = String(update.message.chat.id);
      const text = update.message.text.trim();
      const adminList = String(ADMIN_CHAT_ID || '').split(',').map(s => s.trim()).filter(Boolean);
      const isAdmin = adminList.includes(chatId);

      if (text === '/start') {
        await sendTgMessage(
          chatId,
          `مرحباً بك في <b>M7 Vault</b> ⚡\nشحن ألعاب فوري وبطاقات رقمية تلقائية 24/7.\n\nبخێرهاتی بۆ <b>M7 Vault</b> — شەحنا یاریان و کارتێن دیجیتاڵی ب شێوەکێ ئۆتۆماتیکی.\n\nWelcome to <b>M7 Vault</b> — Instant automated game top-ups & digital cards.`,
          {
            inline_keyboard: [[
              { text: 'فتح المتجر | ڤەکرنا ستۆری | Open Store ⚡', web_app: { url: `https://${req.headers.host}` } }
            ]]
          }
        );
      } else if (isAdmin && text.startsWith('/addusd')) {
        const parts = text.split(/\s+/);
        const targetId = parts[1];
        const usdVal = Number(parts[2]);

        if (!targetId || !Number.isFinite(usdVal) || usdVal <= 0) {
          await sendTgMessage(chatId, `⚠️ شێوازێ دروست:\n<code>/addusd 591827364 10</code>`);
        } else {
          const amountUSD = Number(usdVal.toFixed(2));
          const amountIQD = Math.round(amountUSD * IQD_RATE);

          const updatedUser = await User.findOneAndUpdate(
            { tgId: String(targetId) },
            { $inc: { balance: amountUSD } },
            { new: true, upsert: true }
          );

          await Deposit.create({
            tgId: String(targetId),
            method: 'FAST_SUPPORT_USD',
            amountIQD,
            amountUSD,
            txRef: 'ADMIN_CMD',
            status: 'approved'
          });

          const totalIqd = Math.round(updatedUser.balance * IQD_RATE);
          await sendTgMessage(
            targetId,
            `✅ <b>تم شحن رصيدك في M7 Vault</b>\nالمبلغ المضاف: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرصيدك الحالي: <b>${totalIqd.toLocaleString()} د.ع (${updatedUser.balance.toFixed(2)} USDT)</b>`
          );
          await sendTgMessage(
            chatId,
            `✅ <b>شەحن ب سەرکەفتی هاتە کرن</b>\nئایدی: <code>${targetId}</code>\nبڕێ زێدەکری: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nبالانسێ نوکە: <b>${totalIqd.toLocaleString()} د.ع (${updatedUser.balance.toFixed(2)} USDT)</b>`
          );
        }
      } else if (isAdmin && text.startsWith('/add')) {
        const parts = text.split(/\s+/);
        const targetId = parts[1];
        const iqdVal = Number(parts[2]);

        if (!targetId || !Number.isFinite(iqdVal) || iqdVal <= 0) {
          await sendTgMessage(chatId, `⚠️ شێوازێ دروست:\n<code>/add 591827364 17000</code>`);
        } else {
          const amountIQD = Math.round(iqdVal);
          const amountUSD = Number((amountIQD / IQD_RATE).toFixed(2));

          const updatedUser = await User.findOneAndUpdate(
            { tgId: String(targetId) },
            { $inc: { balance: amountUSD } },
            { new: true, upsert: true }
          );

          await Deposit.create({
            tgId: String(targetId),
            method: 'FAST_SUPPORT_IQD',
            amountIQD,
            amountUSD,
            txRef: 'ADMIN_CMD',
            status: 'approved'
          });

          const totalIqd = Math.round(updatedUser.balance * IQD_RATE);
          await sendTgMessage(
            targetId,
            `✅ <b>تم شحن رصيدك في M7 Vault</b>\nالمبلغ المضاف: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرصيدك الحالي: <b>${totalIqd.toLocaleString()} د.ع (${updatedUser.balance.toFixed(2)} USDT)</b>`
          );
          await sendTgMessage(
            chatId,
            `✅ <b>شەحن ب سەرکەفتی هاتە کرن</b>\nئایدی: <code>${targetId}</code>\nبڕێ زێدەکری: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nبالانسێ نوکە: <b>${totalIqd.toLocaleString()} د.ع (${updatedUser.balance.toFixed(2)} USDT)</b>`
          );
        }
      } else if (isAdmin && text.startsWith('/subusd')) {
        const parts = text.split(/\s+/);
        const targetId = parts[1];
        const usdVal = Number(parts[2]);

        if (!targetId || !Number.isFinite(usdVal) || usdVal <= 0) {
          await sendTgMessage(chatId, `⚠️ شێوازێ دروست:\n<code>/subusd 591827364 10</code>`);
        } else {
          const user = await User.findOne({ tgId: String(targetId) });
          if (!user) {
            await sendTgMessage(chatId, `❌ چ هەژمار ب ئایدیێ <code>${targetId}</code> نەهاتنە دیتن.`);
          } else {
            const amountUSD = Number(usdVal.toFixed(2));
            const amountIQD = Math.round(amountUSD * IQD_RATE);
            const newBal = Math.max(0, Number(((user.balance || 0) - amountUSD).toFixed(2)));
            user.balance = newBal;
            await user.save();

            const totalIqd = Math.round(newBal * IQD_RATE);
            await sendTgMessage(
              targetId,
              `🔻 <b>تم خصم رصيد من محفظتك في M7 Vault</b>\nالمبلغ المخصوم: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرصيدك الحالي: <b>${totalIqd.toLocaleString()} د.ع (${newBal.toFixed(2)} USDT)</b>`
            );
            await sendTgMessage(
              chatId,
              `🔻 <b>پارە ژ هەژمارێ هاتە کێمکرن</b>\nئایدی: <code>${targetId}</code>\nبڕێ کێمکری: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nبالانسێ نوکە: <b>${totalIqd.toLocaleString()} د.ع (${newBal.toFixed(2)} USDT)</b>`
            );
          }
        }
      } else if (isAdmin && text.startsWith('/sub')) {
        const parts = text.split(/\s+/);
        const targetId = parts[1];
        const iqdVal = Number(parts[2]);

        if (!targetId || !Number.isFinite(iqdVal) || iqdVal <= 0) {
          await sendTgMessage(chatId, `⚠️ شێوازێ دروست:\n<code>/sub 591827364 17000</code>`);
        } else {
          const user = await User.findOne({ tgId: String(targetId) });
          if (!user) {
            await sendTgMessage(chatId, `❌ چ هەژمار ب ئایدیێ <code>${targetId}</code> نەهاتنە دیتن.`);
          } else {
            const amountIQD = Math.round(iqdVal);
            const amountUSD = Number((amountIQD / IQD_RATE).toFixed(2));
            const newBal = Math.max(0, Number(((user.balance || 0) - amountUSD).toFixed(2)));
            user.balance = newBal;
            await user.save();

            const totalIqd = Math.round(newBal * IQD_RATE);
            await sendTgMessage(
              targetId,
              `🔻 <b>تم خصم رصيد من محفظتك في M7 Vault</b>\nالمبلغ المخصوم: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرصيدك الحالي: <b>${totalIqd.toLocaleString()} د.ع (${newBal.toFixed(2)} USDT)</b>`
            );
            await sendTgMessage(
              chatId,
              `🔻 <b>پارە ژ هەژمارێ هاتە کێمکرن</b>\nئایدی: <code>${targetId}</code>\nبڕێ کێمکری: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nبالانسێ نوکە: <b>${totalIqd.toLocaleString()} د.ع (${newBal.toFixed(2)} USDT)</b>`
            );
          }
        }
      } else if (isAdmin && text.startsWith('/bal')) {
        const targetId = text.split(/\s+/)[1];
        if (!targetId) {
          await sendTgMessage(chatId, `⚠️ شێوازێ دروست:\n<code>/bal 591827364</code>`);
        } else {
          const u = await User.findOne({ tgId: String(targetId) }).lean();
          if (!u) {
            await sendTgMessage(chatId, `❌ چ هەژمار ب ئایدیێ <code>${targetId}</code> نەهاتنە دیتن.`);
          } else {
            const totalIqd = Math.round((u.balance || 0) * IQD_RATE);
            await sendTgMessage(
              chatId,
              `💳 <b>زانیاریێن هەژمارێ</b>\nئایدی: <code>${u.tgId}</code>\nناڤ: ${u.name || '—'}\nبالانس: <b>${totalIqd.toLocaleString()} د.ع (${Number(u.balance || 0).toFixed(2)} USDT)</b>`
            );
          }
        }
      }
    }

    if (update.callback_query) {
      const cb = update.callback_query;
      const data = cb.data || '';
      if (data.startsWith('dep_ok_') || data.startsWith('dep_no_')) {
        const approve = data.startsWith('dep_ok_');
        const depId = data.replace('dep_ok_', '').replace('dep_no_', '');
        const dep = await Deposit.findById(depId);

        if (dep && dep.status === 'pending') {
          dep.status = approve ? 'approved' : 'rejected';
          await dep.save();

          if (approve) {
            await User.findOneAndUpdate({ tgId: dep.tgId }, { $inc: { balance: dep.amountUSD } });
            await sendTgMessage(dep.tgId, `✅ <b>تم شحن رصيدك في M7 Vault</b>\nالمبلغ المضاف: <b>${dep.amountIQD.toLocaleString()} د.ع (${dep.amountUSD} USDT)</b>`);
          } else {
            await sendTgMessage(dep.tgId, `❌ <b>تم رفض طلب الشحن</b>\nيرجى التأكد من صحة الوصل والمحاولة مجدداً.`);
          }

          await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: cb.message.chat.id,
              message_id: cb.message.message_id,
              text: `${cb.message.text}\n\n<b>الحالة: ${approve ? 'تمت الموافقة ✅' : 'مرفوض ❌'}</b>`,
              parse_mode: 'HTML'
            })
          }).catch(() => {});
        }
      }
    }

    res.status(200).send('OK');
  } catch (err) {
    res.status(200).send('OK');
  }
});

module.exports = app;
