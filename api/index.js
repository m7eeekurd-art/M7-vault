const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json({ limit: '5mb' }));

const {
  MONGODB_URI,
  BOT_TOKEN,
  ADMIN_CHAT_ID,
  G2BULK_API_KEY
} = process.env;

const SUPPLIER_BASE = 'https://api.g2bulk.com/v1';
const IQD_RATE = 1700;
const PROFIT_IQD = 400;

let cachedDb = null;
async function connectDB() {
  if (cachedDb && mongoose.connection.readyState === 1) return cachedDb;
  cachedDb = await mongoose.connect(MONGODB_URI, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000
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
  txRef: String,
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

const BLOCKED_KEYWORDS = [
  'tiktok', 'tik tok',
  'gta', 'grand theft auto', 'rockstar', 'shark card',
  'bigo', 'yalla', 'likee', 'hago', 'tango', 'imo',
  'poppo', 'chamet', 'yoyo', 'soulchill', 'mico',
  'azar', 'uplive', 'lamour', 'livu', 'omi', 'ahlan',
  'topup live', 'live chat', 'voice chat'
];

function isBlockedProduct(text) {
  const lower = String(text || '').toLowerCase();
  return BLOCKED_KEYWORDS.some(kw => lower.includes(kw));
}

function isUnavailable(obj) {
  if (!obj) return true;
  if (obj.in_stock === false || obj.available === false || obj.is_active === false) return true;
  if (typeof obj.stock === 'number' && obj.stock <= 0) return true;
  const st = String(obj.status || '').toLowerCase();
  if (st === 'out_of_stock' || st === 'unavailable' || st === 'disabled' || st === 'inactive') return true;
  return false;
}

const BRAND_MAP = [
  { key: 'pubg mobile', groupKey: 'pubgm', ar: 'شدات ببجي', ku: 'شەحنا پەبجی', en: 'PUBG Mobile' },
  { key: 'pubg', groupKey: 'pubgm', ar: 'شدات ببجي', ku: 'شەحنا پەبجی', en: 'PUBG Mobile' },
  { key: 'free fire', groupKey: 'freefire', ar: 'جواهر فري فاير', ku: 'گەوهەرێن فری فایەر', en: 'Free Fire' },
  { key: 'freefire', groupKey: 'freefire', ar: 'جواهر فري فاير', ku: 'گەوهەرێن فری فایەر', en: 'Free Fire' },
  { key: 'mobile legends', groupKey: 'mlbb', ar: 'ماس موبايل ليجند', ku: 'ئەلماسێن مۆبایل لێجێند', en: 'Mobile Legends' },
  { key: 'call of duty', groupKey: 'codm', ar: 'نقاط كول أوف ديوتي', ku: 'پۆینتێن کۆڵ ئۆف دیوتی', en: 'Call of Duty' },
  { key: 'valorant', groupKey: 'valorant', ar: 'نقاط فالورانت', ku: 'پۆینتێن ڤالۆرانت', en: 'Valorant' },
  { key: 'genshin', groupKey: 'genshin', ar: 'كريستال غينشن إمباكت', ku: 'کریستالێن گێنشین ئیمپاکت', en: 'Genshin Impact' },
  { key: 'honor of kings', groupKey: 'hok', ar: 'توكنز أونر أوف كينغز', ku: 'تۆکنێن ئۆنەر ئۆف کینگز', en: 'Honor of Kings' },
  { key: 'farlight', groupKey: 'farlight', ar: 'جواهر فارلايت 84', ku: 'گەوهەرێن فارلایت 84', en: 'Farlight 84' },
  { key: 'magic chess', groupKey: 'magicchess', ar: 'ماجيك تشيس', ku: 'ماجیک چێس', en: 'Magic Chess' },
  { key: 'clash of clans', groupKey: 'coc', ar: 'جواهر كلاش أوف كلانس', ku: 'گەوهەرێن کلاش ئۆف کلانس', en: 'Clash of Clans' },
  { key: 'clash royale', groupKey: 'clashroyale', ar: 'جواهر كلاش رويال', ku: 'گەوهەرێن کلاش ڕۆیاڵ', en: 'Clash Royale' },
  { key: 'brawl stars', groupKey: 'brawlstars', ar: 'جواهر براول ستارز', ku: 'گەوهەرێن براوڵ ستارز', en: 'Brawl Stars' },
  { key: '8 ball pool', groupKey: '8ball', ar: 'كوينز 8 بول بول', ku: 'کۆینێن 8 بۆڵ پووڵ', en: '8 Ball Pool' },
  { key: 'ea sports fc', groupKey: 'eafc', ar: 'نقاط فيفا FC', ku: 'پۆینتێن فیفا FC', en: 'EA Sports FC' },
  { key: 'fifa', groupKey: 'eafc', ar: 'نقاط فيفا', ku: 'پۆینتێن فیفا', en: 'FIFA' },
  { key: 'efootball', groupKey: 'efootball', ar: 'كوينز إي فوتبول', ku: 'کۆینێن ئی فووتبۆڵ', en: 'eFootball' },
  { key: 'blood strike', groupKey: 'bloodstrike', ar: 'ذهب بلود سترايك', ku: 'زێڕێ بلود سترایک', en: 'Blood Strike' },
  { key: 'arena breakout', groupKey: 'arenabreakout', ar: 'سندات أرينا بريك أوت', ku: 'بۆندێن ئارینا برەیک ئاوت', en: 'Arena Breakout' },
  { key: 'delta force', groupKey: 'deltaforce', ar: 'كوينز دلتا فورس', ku: 'کۆینێن دێلتا فۆرس', en: 'Delta Force' },
  { key: 'wild rift', groupKey: 'wildrift', ar: 'وايلد كورز ليج أوف ليجندز', ku: 'وایلد کۆرز', en: 'Wild Rift' },
  { key: 'league of legends', groupKey: 'lol', ar: 'نقاط ليج أوف ليجندز', ku: 'پۆینتێن لیگ ئۆف لێجێندز', en: 'League of Legends' },
  { key: 'google play', groupKey: 'gplay', ar: 'بطاقات جوجل بلاي', ku: 'کارتێن گۆگل پلەی', en: 'Google Play' },
  { key: 'playstation', groupKey: 'psn', ar: 'بطاقات بلايستيشن', ku: 'کارتێن پلەیستەیشن', en: 'PlayStation' },
  { key: 'psn', groupKey: 'psn', ar: 'بطاقات بلايستيشن', ku: 'کارتێن پلەیستەیشن', en: 'PlayStation' },
  { key: 'steam', groupKey: 'steam', ar: 'بطاقات ستيم', ku: 'کارتێن ستیم', en: 'Steam' },
  { key: 'apple', groupKey: 'apple', ar: 'بطاقات آبل آيتونز', ku: 'کارتێن ئەپڵ ئایتونز', en: 'Apple iTunes' },
  { key: 'itunes', groupKey: 'apple', ar: 'بطاقات آيتونز', ku: 'کارتێن ئایتونز', en: 'Apple iTunes' },
  { key: 'razer gold', groupKey: 'razer', ar: 'بطاقات ريزر جولد', ku: 'کارتێن ڕەیزەر گۆڵد', en: 'Razer Gold' },
  { key: 'roblox', groupKey: 'roblox', ar: 'بطاقات روبلوكس', ku: 'کارتێن ڕۆبلۆکس', en: 'Roblox' },
  { key: 'xbox', groupKey: 'xbox', ar: 'بطاقات إكس بوكس', ku: 'کارتێن ئێکس بۆکس', en: 'Xbox' },
  { key: 'nintendo', groupKey: 'nintendo', ar: 'بطاقات نينتندو', ku: 'کارتێن نینتێندۆ', en: 'Nintendo' },
  { key: 'netflix', groupKey: 'netflix', ar: 'بطاقات نتفليكس', ku: 'کارتێن نێتفلیکس', en: 'Netflix' },
  { key: 'spotify', groupKey: 'spotify', ar: 'بطاقات سبوتيفاي', ku: 'کارتێن سپۆتیفای', en: 'Spotify' },
  { key: 'discord', groupKey: 'discord', ar: 'ديسكورد نيترو', ku: 'دیسکۆرد نایترۆ', en: 'Discord' }
];

function classifyAndTranslate(baseName, packageSuffix, fallbackGroup) {
  const cleanBase = String(baseName || '').trim();
  const cleanPkg = String(packageSuffix || '').trim();
  const fullClean = cleanPkg ? `${cleanBase} ${cleanPkg}` : cleanBase;
  const lower = fullClean.toLowerCase();

  for (const b of BRAND_MAP) {
    if (lower.includes(b.key)) {
      const regex = new RegExp(b.key, 'ig');
      const extra = cleanBase.replace(regex, '').replace(/^[\s\-:|]+/, '').trim();
      const tail = [extra, cleanPkg].filter(Boolean).join(' ').trim();
      const suffixText = tail ? ` ${tail}` : '';
      return {
        groupId: b.groupKey,
        groupTitle: { ar: b.ar, ku: b.ku, en: b.en },
        itemTitle: {
          ar: `${b.ar}${suffixText}`,
          ku: `${b.ku}${suffixText}`,
          en: `${b.en}${suffixText}`
        }
      };
    }
  }

  const baseGroup = String(fallbackGroup || cleanBase.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  return {
    groupId: baseGroup,
    groupTitle: { ar: cleanBase, ku: cleanBase, en: cleanBase },
    itemTitle: { ar: fullClean, ku: fullClean, en: fullClean }
  };
}

let memoryCatalog = { time: 0, items: [] };
let refreshPromise = null;

async function fetchSupplierCatalog() {
  const headers = G2BULK_API_KEY ? { 'X-API-Key': G2BULK_API_KEY } : {};
  const allItems = [];

  try {
    const gamesRes = await fetch(`${SUPPLIER_BASE}/games`, {
      headers,
      signal: AbortSignal.timeout(4000)
    });
    const gamesData = await gamesRes.json();

    if (gamesRes.ok && Array.isArray(gamesData.games)) {
      const validGames = gamesData.games.filter(
        g => !isBlockedProduct(g.name) && !isBlockedProduct(g.code) && !isUnavailable(g)
      );

      const catResults = await Promise.allSettled(
        validGames.map(async g => {
          const cRes = await fetch(`${SUPPLIER_BASE}/games/${encodeURIComponent(g.code)}/catalogue`, {
            headers,
            signal: AbortSignal.timeout(3500)
          });
          const cData = await cRes.json();
          return { game: g, catalogues: cData?.catalogues || [] };
        })
      );

      for (const r of catResults) {
        if (r.status !== 'fulfilled') continue;
        const { game, catalogues } = r.value;
        const logoUrl = game.image || game.icon || game.logo || game.thumbnail || '';

        for (const c of catalogues) {
          if (isUnavailable(c) || isBlockedProduct(c.name)) continue;
          const baseCost = Number(c.amount);
          if (!baseCost || baseCost <= 0) continue;

          const sellIQD = Math.round(baseCost * IQD_RATE) + PROFIT_IQD;
          const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
          const meta = classifyAndTranslate(game.name, c.name, game.code);

          allItems.push({
            id: `game___${game.code}___${c.name}`,
            orderKind: 'game',
            category: 'games',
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

    const prodRes = await fetch(`${SUPPLIER_BASE}/products`, {
      headers,
      signal: AbortSignal.timeout(4000)
    });
    const prodData = await prodRes.json();
    const rawProducts = Array.isArray(prodData?.products)
      ? prodData.products
      : Array.isArray(prodData?.data)
        ? prodData.data
        : [];

    for (const p of rawProducts) {
      const pName = p.name || p.title || '';
      if (!pName || isUnavailable(p) || isBlockedProduct(pName) || isBlockedProduct(p.category_name)) continue;

      const baseCost = Number(p.price ?? p.amount ?? 0);
      if (!baseCost || baseCost <= 0) continue;

      const sellIQD = Math.round(baseCost * IQD_RATE) + PROFIT_IQD;
      const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
      const logoUrl = p.image || p.icon || p.logo || p.thumbnail || '';
      const meta = classifyAndTranslate(pName, '', p.category_name);

      allItems.push({
        id: `card___${p.id}`,
        orderKind: 'card',
        category: 'cards',
        groupId: meta.groupId,
        logoUrl,
        groupTitle: meta.groupTitle,
        supplierProductId: p.id,
        name: meta.itemTitle,
        baseCost,
        sellIQD,
        sellUSD,
        needsPlayerId: false
      });
    }
  } catch (_) {}

  if (!allItems.length) {
    const starter = [
      { kind: 'game', cat: 'games', code: 'pubgm', gName: 'PUBG Mobile', cName: '60 UC', cost: 0.88, pid: true },
      { kind: 'game', cat: 'games', code: 'pubgm', gName: 'PUBG Mobile', cName: '325 UC', cost: 4.45, pid: true },
      { kind: 'game', cat: 'games', code: 'pubgm', gName: 'PUBG Mobile', cName: '660 UC', cost: 8.85, pid: true },
      { kind: 'game', cat: 'games', code: 'freefire', gName: 'Free Fire', cName: '100 Diamonds', cost: 0.90, pid: true },
      { kind: 'game', cat: 'games', code: 'mlbb', gName: 'Mobile Legends', cName: '86 Diamonds', cost: 1.25, pid: true },
      { kind: 'game', cat: 'games', code: 'codm', gName: 'Call of Duty', cName: '80 CP', cost: 0.95, pid: true },
      { kind: 'card', cat: 'cards', pId: 'gplay-10', gName: 'Google Play $10 US', cName: '', cost: 9.10, pid: false },
      { kind: 'card', cat: 'cards', pId: 'psn-10', gName: 'PlayStation $10 US', cName: '', cost: 9.20, pid: false },
      { kind: 'card', cat: 'cards', pId: 'steam-5', gName: 'Steam $5 Global', cName: '', cost: 4.90, pid: false }
    ];
    for (const s of starter) {
      const sellIQD = Math.round(s.cost * IQD_RATE) + PROFIT_IQD;
      const sellUSD = Number((sellIQD / IQD_RATE).toFixed(2));
      const meta = classifyAndTranslate(s.gName, s.cName, s.code);
      allItems.push({
        id: s.kind === 'game' ? `game___${s.code}___${s.cName}` : `card___${s.pId}`,
        orderKind: s.kind,
        category: s.cat,
        groupId: meta.groupId,
        logoUrl: '',
        groupTitle: meta.groupTitle,
        gameCode: s.code,
        catalogueName: s.cName,
        supplierProductId: s.pId,
        name: meta.itemTitle,
        baseCost: s.cost,
        sellIQD,
        sellUSD,
        needsPlayerId: s.pid
      });
    }
  }

  allItems.sort((a, b) => a.sellIQD - b.sellIQD);
  memoryCatalog = { time: Date.now(), items: allItems };
  await CatalogCache.findOneAndUpdate(
    { key: 'main' },
    { items: allItems, updatedAt: new Date() },
    { upsert: true }
  ).catch(() => {});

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
  if (memoryCatalog.items.length && now - memoryCatalog.time < 5 * 60 * 1000) {
    return memoryCatalog.items;
  }

  const dbCache = await CatalogCache.findOne({ key: 'main' }).lean().catch(() => null);
  if (dbCache && Array.isArray(dbCache.items) && dbCache.items.length) {
    memoryCatalog = { time: new Date(dbCache.updatedAt).getTime(), items: dbCache.items };
    if (now - memoryCatalog.time >= 5 * 60 * 1000) {
      triggerBackgroundRefresh();
    }
    return dbCache.items;
  }

  return await fetchSupplierCatalog();
}

// 1. Initialize Store & User
app.post('/api/init', async (req, res) => {
  try {
    await connectDB();
    const { tgId, name, username } = req.body || {};
    const safeTgId = String(tgId || 'guest');

    let user = await User.findOne({ tgId: safeTgId });
    if (!user) {
      user = await User.create({ tgId: safeTgId, name: name || 'User', username: username || '' });
    }

    const [catalog, orders] = await Promise.all([
      getLiveCatalog(),
      Order.find({ tgId: safeTgId }).sort({ createdAt: -1 }).limit(20).lean()
    ]);

    res.json({ user, catalog, orders, rate: IQD_RATE });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Place Order (Games or Digital Cards)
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
            await new Promise(r => setTimeout(r, 2500));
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

// 3. Top-Up Request (FIB / QiCard / USDT)
app.post('/api/deposit', async (req, res) => {
  try {
    await connectDB();
    const { tgId, method, amountInput, txRef } = req.body;
    const val = Number(amountInput);
    if (!tgId || !val || val <= 0) return res.status(400).json({ error: 'Invalid amount' });

    let amountUSD = 0;
    let amountIQD = 0;

    if (method === 'USDT') {
      amountUSD = Number(val.toFixed(2));
      amountIQD = Math.round(amountUSD * IQD_RATE);
    } else {
      amountIQD = Math.round(val);
      amountUSD = Number((amountIQD / IQD_RATE).toFixed(2));
    }

    if (amountUSD < 0.5) return res.status(400).json({ error: 'Amount too small' });

    const deposit = await Deposit.create({
      tgId: String(tgId),
      method,
      amountIQD,
      amountUSD,
      txRef: txRef || 'No Ref'
    });

    await sendTgMessage(
      ADMIN_CHAT_ID,
      `💳 <b>طلب شحن رصيد - M7 Vault</b>\n\nالمستخدم: <code>${tgId}</code>\nالطريقة: <b>${method}</b>\nالمبلغ: <b>${amountIQD.toLocaleString()} د.ع (${amountUSD} USDT)</b>\nرقم العملية / الملاحظة: <code>${txRef}</code>`,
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

// 4. Telegram Bot Webhook
app.post('/api/webhook', async (req, res) => {
  try {
    await connectDB();
    const update = req.body;

    if (update.message && update.message.text === '/start') {
      const chatId = update.message.chat.id;
      await sendTgMessage(
        chatId,
        `مرحباً بك في <b>M7 Vault</b> ⚡\nشحن ألعاب فوري وبطاقات رقمية تلقائية 24/7.\n\nبخێرهاتی بۆ <b>M7 Vault</b> — شەحنا یاریان و کارتێن دیجیتاڵی ب شێوەکێ ئۆتۆماتیکی.`,
        {
          inline_keyboard: [[
            { text: 'فتح المتجر | ڤەکرنا ستۆری ⚡', web_app: { url: `https://${req.headers.host}` } }
          ]]
        }
      );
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
