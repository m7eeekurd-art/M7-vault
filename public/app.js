const tg = window.Telegram?.WebApp;
if (tg) { tg.expand(); tg.ready(); }

const CACHE_KEY = 'M7_VAULT_CACHE_V26';
const ICON_CACHE_KEY = 'M7_REAL_ICONS_V25';

// ڕێکخستنێن شەحنکرنێ
const SUPPORT_USERNAME = 'M7support';
const USDT_TRC20_ADDRESS = 'TFNmJNgXNy8DUFUTqLGARuJJbA9dUgeyCS';

let currentLang = 'ar';
let currentTab = 'games';
let activeGroupId = null;
let activeSubTab = null;
let selectedItem = null;

const GAME_POPULARITY = {
  pubgm: 1,
  freefire: 2,
  '8ball': 3,
  deltaforce: 4,
  codm: 5,
  mlbb: 6,
  eafc: 7,
  valorant: 8,
  farlight: 9,
  efootball: 10,
  genshin: 11,
  hok: 12,
  coc: 13,
  brawlstars: 14,
  bloodstrike: 15,
  arenabreakout: 16,
  clashroyale: 17,
  magicchess: 18,
  nikke: 19,
  crossfire: 20,
  goldenspatula: 21,
  revelation: 22,
  eggyparty: 23
};

const CARD_POPULARITY = {
  pubgm_voucher: 1,
  telegram: 2,
  gplay: 3,
  apple: 4,
  psn: 5,
  steam: 6,
  razer: 7,
  roblox: 8,
  xbox: 9,
  nintendo: 10,
  netflix: 11,
  spotify: 12,
  discord: 13,
  amazon: 14
};

const APP_ICON_QUERIES = {
  pubgm: { term: 'PUBG MOBILE', match: /pubg/i },
  pubgm_voucher: { term: 'PUBG MOBILE', match: /pubg/i },
  freefire: { term: 'Free Fire', match: /free fire/i },
  '8ball': { term: '8 Ball Pool', match: /8 ball pool/i },
  deltaforce: { term: 'Delta Force', match: /delta force/i },
  codm: { term: 'Call of Duty Mobile', match: /call of duty/i },
  mlbb: { term: 'Mobile Legends Bang Bang', match: /mobile legends/i },
  eafc: { term: 'EA SPORTS FC Mobile', match: /ea sports fc|fifa/i },
  efootball: { term: 'eFootball', match: /efootball/i },
  valorant: { term: 'Riot Mobile', match: /riot mobile|valorant/i },
  farlight: { term: 'Farlight 84', match: /farlight/i },
  genshin: { term: 'Genshin Impact', match: /genshin/i },
  hok: { term: 'Honor of Kings', match: /honor of kings/i },
  coc: { term: 'Clash of Clans', match: /clash of clans/i },
  brawlstars: { term: 'Brawl Stars', match: /brawl stars/i },
  bloodstrike: { term: 'Blood Strike', match: /blood strike/i },
  arenabreakout: { term: 'Arena Breakout', match: /arena breakout/i },
  clashroyale: { term: 'Clash Royale', match: /clash royale/i },
  magicchess: { term: 'Magic Chess Go Go', match: /magic chess/i },
  nikke: { term: 'GODDESS OF VICTORY NIKKE', match: /nikke/i },
  crossfire: { term: 'CrossFire Legends', match: /crossfire/i },
  goldenspatula: { term: 'Golden Spatula', match: /golden spatula/i },
  revelation: { term: 'Revelation M', match: /revelation/i },
  eggyparty: { term: 'Eggy Party', match: /eggy party/i },
  telegram: { term: 'Telegram Messenger', match: /telegram/i },
  gplay: { term: 'Google Play Games', match: /google play/i },
  apple: { term: 'Apple Store', match: /apple store|apple support/i },
  psn: { term: 'PlayStation App', match: /playstation/i },
  steam: { term: 'Steam Mobile', match: /steam/i },
  razer: { term: 'Razer Cortex', match: /razer/i },
  roblox: { term: 'Roblox', match: /roblox/i },
  xbox: { term: 'Xbox', match: /xbox/i },
  nintendo: { term: 'Nintendo Switch Online', match: /nintendo/i },
  netflix: { term: 'Netflix', match: /netflix/i },
  spotify: { term: 'Spotify', match: /spotify/i },
  discord: { term: 'Discord', match: /discord/i },
  amazon: { term: 'Amazon Shopping', match: /amazon/i }
};

const DEFAULT_CATALOG = [
  { id: 'game___pubgm___60 UC', orderKind: 'game', category: 'games', groupId: 'pubgm', groupTitle: { ar: 'شدات ببجي', ku: 'شەحنا پوبجی', en: 'PUBG Mobile' }, name: { ar: 'شدات ببجي 60 UC', ku: 'شەحنا پوبجی 60 UC', en: 'PUBG Mobile 60 UC' }, sellIQD: 973, sellUSD: 0.57, needsPlayerId: true },
  { id: 'game___freefire___100 Diamonds', orderKind: 'game', category: 'games', groupId: 'freefire', groupTitle: { ar: 'جواهر فري فاير', ku: 'گەوهەرێن فری فایەر', en: 'Free Fire' }, name: { ar: 'جواهر فري فاير 100 Diamonds', ku: 'گەوهەرێن فری فایەر 100 Diamonds', en: 'Free Fire 100 Diamonds' }, sellIQD: 487, sellUSD: 0.29, needsPlayerId: true },
  { id: 'game___8ball___20000 Coins', orderKind: 'game', category: 'games', groupId: '8ball', groupTitle: { ar: 'كوينز 8 بول بول', ku: 'کۆینێن بلیارد 8 Ball', en: '8 Ball Pool' }, name: { ar: 'كوينز 8 بول بول 20,000 Coins', ku: 'کۆینێن بلیارد 20,000 Coins', en: '8 Ball Pool 20,000 Coins' }, sellIQD: 2290, sellUSD: 1.35, needsPlayerId: true },
  { id: 'game___deltaforce___60 Coins', orderKind: 'game', category: 'games', groupId: 'deltaforce', groupTitle: { ar: 'كوينز دلتا فورس', ku: 'کۆینێن دێلتا فۆرس', en: 'Delta Force' }, name: { ar: 'كوينز دلتا فورس 60 Coins', ku: 'کۆینێن دێلتا فۆرس 60 Coins', en: 'Delta Force 60 Coins' }, sellIQD: 781, sellUSD: 0.46, needsPlayerId: true },
  { id: 'game___codm___80 CP', orderKind: 'game', category: 'games', groupId: 'codm', groupTitle: { ar: 'نقاط كول أوف ديوتي', ku: 'پۆینتێن کۆڵ ئۆف دیوتی', en: 'Call of Duty' }, name: { ar: 'نقاط كول أوف ديوتي 80 CP', ku: 'پۆینتێن کۆڵ ئۆف دیوتی 80 CP', en: 'Call of Duty 80 CP' }, sellIQD: 2360, sellUSD: 1.39, needsPlayerId: true },
  { id: 'game___mlbb___86 Diamonds', orderKind: 'game', category: 'games', groupId: 'mlbb', groupTitle: { ar: 'ماس موبايل ليجند', ku: 'ئەلماسێن مۆبایل لێجێند', en: 'Mobile Legends' }, name: { ar: 'ماس موبايل ليجند 86 Diamonds', ku: 'ئەلماسێن مۆبایل لێجێند 86 Diamonds', en: 'Mobile Legends 86 Diamonds' }, sellIQD: 556, sellUSD: 0.33, needsPlayerId: true },
  { id: 'game___eafc___100 Points', orderKind: 'game', category: 'games', groupId: 'eafc', groupTitle: { ar: 'نقاط فيفا EA FC', ku: 'پۆینتێن فیفا EA FC', en: 'EA Sports FC' }, name: { ar: 'نقاط فيفا EA FC 100', ku: 'پۆینتێن فیفا EA FC 100', en: 'EA Sports FC 100' }, sellIQD: 1950, sellUSD: 1.15, needsPlayerId: true },
  { id: 'game___valorant___125 VP', orderKind: 'game', category: 'games', groupId: 'valorant', groupTitle: { ar: 'نقاط فالورانت', ku: 'پۆینتێن ڤالۆرانت', en: 'Valorant' }, name: { ar: 'نقاط فالورانت 125 VP', ku: 'پۆینتێن ڤالۆرانت 125 VP', en: 'Valorant 125 VP' }, sellIQD: 2450, sellUSD: 1.44, needsPlayerId: true },
  { id: 'game___farlight___100 Diamonds', orderKind: 'game', category: 'games', groupId: 'farlight', groupTitle: { ar: 'جواهر فارلايت 84', ku: 'گەوهەرێن فارلایت 84', en: 'Farlight 84' }, name: { ar: 'جواهر فارلايت 84 100', ku: 'گەوهەرێن فارلایت 84 100', en: 'Farlight 84 100' }, sellIQD: 1850, sellUSD: 1.09, needsPlayerId: true },
  { id: 'card___gplay-10', orderKind: 'card', category: 'cards', groupId: 'gplay', groupTitle: { ar: 'بطاقات جوجل بلاي', ku: 'کارتێن گۆگل پلەی', en: 'Google Play' }, name: { ar: 'بطاقات جوجل بلاي $10 US', ku: 'کارتێن گۆگل پلەی $10 US', en: 'Google Play $10 US' }, sellIQD: 16380, sellUSD: 9.64, needsPlayerId: false },
  { id: 'card___apple-10', orderKind: 'card', category: 'cards', groupId: 'apple', groupTitle: { ar: 'بطاقات آبل آيتونز', ku: 'کارتێن ئەپڵ ئایتونز', en: 'Apple iTunes' }, name: { ar: 'بطاقات آبل آيتونز $10 US', ku: 'کارتێن ئەپڵ ئایتونز $10 US', en: 'Apple iTunes $10 US' }, sellIQD: 16720, sellUSD: 9.84, needsPlayerId: false },
  { id: 'card___psn-10', orderKind: 'card', category: 'cards', groupId: 'psn', groupTitle: { ar: 'بطاقات بلايستيشن', ku: 'کارتێن پلەیستەیشن', en: 'PlayStation' }, name: { ar: 'بطاقات بلايستيشن $10 US', ku: 'کارتێن پلەیستەیشن $10 US', en: 'PlayStation $10 US' }, sellIQD: 16550, sellUSD: 9.74, needsPlayerId: false }
];

let storeData = { user: { balance: 0 }, catalog: DEFAULT_CATALOG, orders: [], rate: 1700 };

const CARD_MATCH_KEYWORDS = [
  'gift card', 'giftcard', 'voucher', 'redeem', 'cd key', 'cd-key',
  'pin', 'pins', 'e-pin', 'epin', 'subscription', 'nitro',
  'telegram', 'tg stars', 'google play', 'gplay', 'apple', 'itunes',
  'app store', 'steam', 'playstation', 'psn', 'xbox', 'nintendo',
  'eshop', 'razer', 'roblox', 'netflix', 'spotify', 'discord',
  'amazon', 'shahid', 'starzplay', 'anghami', 'osn', 'crunchyroll',
  'canva', 'chatgpt', 'openai', 'microsoft', 'office', 'windows',
  'kaspersky', 'nordvpn', 'expressvpn', 'visa', 'mastercard', 'wallet code'
];

function getCanonicalGroupKey(rawGroupId, rawTitle) {
  const combined = `${rawGroupId || ''} ${rawTitle || ''}`.toLowerCase();
  if (combined.includes('eafc') || combined.includes('ea fc') || combined.includes('ea sports fc') || combined.includes('fc 24') || combined.includes('fc24') || combined.includes('fc 25') || combined.includes('fc25') || combined.includes('fifa')) return 'eafc';
  if (combined.includes('efootball') || combined.includes('e-football') || combined.includes('pes')) return 'efootball';
  if (combined.includes('telegram') || combined.includes('tg stars')) return 'telegram';
  if (combined.includes('pubg') && (combined.includes('voucher') || combined.includes('code') || combined.includes('pin'))) return 'pubgm_voucher';
  if (combined.includes('pubg')) return 'pubgm';
  if (combined.includes('free fire') || combined.includes('freefire')) return 'freefire';
  if (combined.includes('8 ball') || combined.includes('8ball')) return '8ball';
  if (combined.includes('delta force') || combined.includes('deltaforce')) return 'deltaforce';
  if (combined.includes('call of duty') || combined.includes('codm') || combined.includes('cod mobile')) return 'codm';
  if (combined.includes('mobile legends') || combined.includes('mlbb')) return 'mlbb';
  if (combined.includes('valorant')) return 'valorant';
  if (combined.includes('farlight')) return 'farlight';
  if (combined.includes('genshin')) return 'genshin';
  if (combined.includes('honor of kings') || combined.includes('hok')) return 'hok';
  if (combined.includes('clash of clans') || combined.includes('coc')) return 'coc';
  if (combined.includes('brawl stars') || combined.includes('brawlstars')) return 'brawlstars';
  if (combined.includes('blood strike') || combined.includes('bloodstrike')) return 'bloodstrike';
  if (combined.includes('arena breakout') || combined.includes('arenabreakout')) return 'arenabreakout';
  if (combined.includes('clash royale') || combined.includes('clashroyale')) return 'clashroyale';
  if (combined.includes('magic chess') || combined.includes('magicchess')) return 'magicchess';
  if (combined.includes('nikke')) return 'nikke';
  if (combined.includes('crossfire') || combined.includes('cross fire')) return 'crossfire';
  if (combined.includes('golden spatula') || combined.includes('goldenspatula')) return 'goldenspatula';
  if (combined.includes('revelation')) return 'revelation';
  if (combined.includes('eggy party') || combined.includes('eggyparty')) return 'eggyparty';
  if (combined.includes('google play') || combined.includes('gplay')) return 'gplay';
  if (combined.includes('apple') || combined.includes('itunes') || combined.includes('app store')) return 'apple';
  if (combined.includes('steam')) return 'steam';
  if (combined.includes('playstation') || combined.includes('psn')) return 'psn';
  if (combined.includes('razer')) return 'razer';
  if (combined.includes('roblox')) return 'roblox';
  if (combined.includes('xbox')) return 'xbox';
  if (combined.includes('nintendo') || combined.includes('eshop')) return 'nintendo';
  if (combined.includes('netflix')) return 'netflix';
  if (combined.includes('spotify')) return 'spotify';
  if (combined.includes('discord') || combined.includes('nitro')) return 'discord';
  if (combined.includes('amazon')) return 'amazon';

  const clean = String(rawTitle || rawGroupId || '')
    .toLowerCase()
    .replace(/\((global|mena|us|usa|uk|eu|tr|br|sea|asia|id|my|sg|ph|th|direct|top[- ]?up|pin|voucher|card)\)/ig, '')
    .replace(/\b(global|direct|top[- ]?up|recharge)\b/ig, '')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '_')
    .replace(/^_|_$/g, '');

  return clean || String(rawGroupId || 'other');
}

function normalizeCatalogItems(list) {
  const seenIds = new Set();
  const seenUniquePackages = new Set();
  const output = [];

  for (const item of (list || [])) {
    if (!item || !item.id || seenIds.has(item.id)) continue;

    const str = `${item.groupId || ''} ${item.groupTitle?.en || ''} ${item.name?.en || ''} ${item.name?.ar || ''}`.toLowerCase();
    if (str.includes('binance') || str.includes('bnb') || str.includes('busd') || str.includes('test 1') || str.includes('test1')) continue;

    const isCard =
      item.category === 'cards' ||
      item.orderKind === 'card' ||
      CARD_MATCH_KEYWORDS.some(kw => str.includes(kw)) ||
      /\bcard(s)?\b/i.test(str);

    const fixedCategory = isCard ? 'cards' : 'games';
    const baseTitleEn = item.groupTitle?.en || item.groupTitle?.ar || item.name?.en || '';
    const fixedGroupId = getCanonicalGroupKey(item.groupId, baseTitleEn);

    const kuGroupTitle = (item.groupTitle?.ku || '').replace(/پەبجی/g, 'پوبجی');
    const kuItemTitle = (item.name?.ku || '').replace(/پەبجی/g, 'پوبجی');

    const pkgDedupeKey = `${fixedCategory}::${fixedGroupId}::${String(item.name?.en || item.name?.ar || '').toLowerCase().replace(/\s+/g, ' ').trim()}::${item.sellIQD}`;
    if (seenUniquePackages.has(pkgDedupeKey)) continue;

    seenIds.add(item.id);
    seenUniquePackages.add(pkgDedupeKey);

    output.push({
      ...item,
      category: fixedCategory,
      groupId: fixedGroupId,
      groupTitle: {
        ...item.groupTitle,
        ku: kuGroupTitle
      },
      name: {
        ...item.name,
        ku: kuItemTitle
      }
    });
  }

  return output;
}

try {
  const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
  if (saved && Array.isArray(saved.catalog) && saved.catalog.length) {
    storeData = {
      user: saved.user || { balance: 0 },
      catalog: normalizeCatalogItems(saved.catalog),
      orders: Array.isArray(saved.orders) ? saved.orders : [],
      rate: saved.rate || 1700
    };
  }
} catch (_) {}

const BRAND_SVGS = {
  pubgm: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_pubg26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FBBF24"/><stop offset="55%" stop-color="#D97706"/><stop offset="100%" stop-color="#451A03"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_pubg26)"/><path d="M17 25C17 16 23.5 11 32 11C40.5 11 47 16 47 25V37H17V25Z" fill="#0F172A" stroke="#FEF08A" stroke-width="2.5"/><rect x="20" y="24" width="24" height="7.5" rx="2" fill="#FACC15"/><path d="M23 37V41H41V37" stroke="#FEF08A" stroke-width="2.2"/><text x="32" y="54" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900" font-family="sans-serif">PUBG</text></svg>`,
  pubgm_voucher: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_ucv" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#0F172A"/><rect x="4" y="4" width="56" height="56" rx="13" fill="none" stroke="#FACC15" stroke-width="2.5"/><circle cx="32" cy="27" r="14" fill="url(#g_ucv)"/><text x="32" y="32" text-anchor="middle" fill="#090D16" font-size="13" font-weight="900" font-family="sans-serif">UC</text><text x="32" y="53" text-anchor="middle" fill="#FDE047" font-size="8.5" font-weight="900" font-family="sans-serif">VOUCHER</text></svg>`,
  telegram: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_tg26" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_tg26)"/><path d="M48 18L14 31.5L25.5 35.5L42 24.5L29 37L42 46.5L48 18Z" fill="#FFF"/><polygon points="29,37 28,46 33.5,40.5" fill="#BAE6FD"/></svg>`,
  freefire: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_ff26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF512F"/><stop offset="100%" stop-color="#7F1D1D"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_ff26)"/><path d="M36 10L22 31H32L26 51L45 27H34L36 10Z" fill="#FEF08A"/><text x="32" y="58" text-anchor="middle" fill="#FFF" font-size="8.5" font-weight="900" font-family="sans-serif">FREE FIRE</text></svg>`,
  '8ball': `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_8b26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#064E3B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_8b26)"/><circle cx="32" cy="30" r="19" fill="#090D16" stroke="#FBBF24" stroke-width="2"/><circle cx="32" cy="30" r="8.5" fill="#FFF"/><text x="32" y="34.5" text-anchor="middle" fill="#090D16" font-size="13" font-weight="900" font-family="sans-serif">8</text><text x="32" y="57" text-anchor="middle" fill="#FEF08A" font-size="8" font-weight="900" font-family="sans-serif">8 BALL POOL</text></svg>`,
  deltaforce: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_df26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#065F46"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_df26)"/><polygon points="32,10 49,44 32,36 15,44" fill="#34D399" stroke="#A7F3D0" stroke-width="1.5"/><text x="32" y="56" text-anchor="middle" fill="#FFF" font-size="8" font-weight="900" font-family="sans-serif">DELTA FORCE</text></svg>`,
  codm: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_cod26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#27272A"/><stop offset="100%" stop-color="#09090B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_cod26)"/><path d="M15 17H23L32 32L41 17H49V43H42V28L32 44L22 28V43H15V17Z" fill="#FACC15"/><text x="32" y="56" text-anchor="middle" fill="#F4F4F5" font-size="8.5" font-weight="900" font-family="sans-serif">COD MOBILE</text></svg>`,
  mlbb: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_ml26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_ml26)"/><polygon points="32,10 49,25 32,49 15,25" fill="none" stroke="#FACC15" stroke-width="3.2"/><polygon points="32,17 42,26 32,41 22,26" fill="#38BDF8"/><text x="32" y="58" text-anchor="middle" fill="#FDE047" font-size="8.5" font-weight="900" font-family="sans-serif">MLBB</text></svg>`,
  eafc: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#090D16"/><polygon points="14,44 32,14 50,44" fill="none" stroke="#34D399" stroke-width="4"/><text x="32" y="40" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900" font-family="sans-serif">FC</text><text x="32" y="56" text-anchor="middle" fill="#34D399" font-size="8" font-weight="900" font-family="sans-serif">EA SPORTS</text></svg>`,
  efootball: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1E3A8A"/><circle cx="32" cy="30" r="17" fill="#FACC15"/><text x="32" y="35" text-anchor="middle" fill="#1E3A8A" font-size="14" font-weight="900" font-family="sans-serif">eF</text><text x="32" y="56" text-anchor="middle" fill="#FFF" font-size="8" font-weight="900" font-family="sans-serif">eFOOTBALL</text></svg>`,
  valorant: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FA4454"/><path d="M14 19L30 43H38L22 19H14ZM50 19L37 38H45L50 30V19Z" fill="#FFF"/></svg>`,
  genshin: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_gen26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284C7"/><stop offset="100%" stop-color="#312E81"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_gen26)"/><path d="M32 10L37 27L54 32L37 37L32 54L27 37L10 32L27 27L32 10Z" fill="#FEF08A"/></svg>`,
  hok: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_hok26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D97706"/><stop offset="100%" stop-color="#7C2D12"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_hok26)"/><path d="M14 41L18 21L28 30L32 17L36 30L46 21L50 41H14Z" fill="#FDE047"/><text x="32" y="54" text-anchor="middle" fill="#FFF" font-size="9" font-weight="900" font-family="sans-serif">HOK</text></svg>`,
  coc: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_coc26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#B45309"/><stop offset="100%" stop-color="#451A03"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_coc26)"/><path d="M32 12L48 19V33C48 43 41 50 32 53C23 50 16 43 16 33V19L32 12Z" fill="#F59E0B" stroke="#FEF3C7" stroke-width="2.5"/><text x="32" y="36" text-anchor="middle" fill="#451A03" font-size="11" font-weight="900" font-family="sans-serif">COC</text></svg>`,
  brawlstars: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FACC15"/><circle cx="32" cy="32" r="18" fill="#18181B"/><circle cx="26" cy="29" r="3.5" fill="#FACC15"/><circle cx="38" cy="29" r="3.5" fill="#FACC15"/><path d="M25 39H39" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/></svg>`,
  bloodstrike: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#7F1D1D"/><path d="M20 16H44L36 32L44 48H20L28 32L20 16Z" fill="#FCA5A5"/></svg>`,
  arenabreakout: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1C1917"/><polygon points="32,14 50,48 14,48" fill="none" stroke="#EAB308" stroke-width="3.5"/><text x="32" y="43" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900" font-family="sans-serif">AB</text></svg>`,
  clashroyale: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1D4ED8"/><path d="M15 41L19 21L28 30L32 17L36 30L45 21L49 41H15Z" fill="#FACC15"/></svg>`,
  farlight: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_fl26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F97316"/><stop offset="100%" stop-color="#1E293B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_fl26)"/><path d="M18 17H48L43 25H27V30H40L36 37H27V47H18V17Z" fill="#FFF"/><text x="45" y="48" text-anchor="middle" fill="#38BDF8" font-size="12" font-weight="900" font-family="sans-serif">84</text></svg>`,
  magicchess: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_mc26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#1E1B4B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_mc26)"/><path d="M23 45H41L38 29L43 21L35 15L25 20L21 28L27 31L23 45Z" fill="#FBBF24"/><text x="32" y="56" text-anchor="middle" fill="#E9D5FF" font-size="8.5" font-weight="900" font-family="sans-serif">CHESS</text></svg>`,
  nikke: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_nik26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#18181B"/><stop offset="100%" stop-color="#7F1D1D"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_nik26)"/><path d="M16 17L32 45L48 17H40L32 32L24 17H16Z" fill="#F87171"/><text x="32" y="56" text-anchor="middle" fill="#FFF" font-size="9.5" font-weight="900" font-family="sans-serif">NIKKE</text></svg>`,
  crossfire: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#B91C1C"/><text x="32" y="40" text-anchor="middle" fill="#FEF08A" font-size="22" font-weight="900" font-family="sans-serif">CF</text></svg>`,
  goldenspatula: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0369A1"/><circle cx="32" cy="24" r="10" fill="#FACC15"/><rect x="29" y="32" width="6" height="18" rx="3" fill="#FACC15"/></svg>`,
  revelation: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_rev26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#1E3A8A"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_rev26)"/><path d="M15 36C21 24 28 19 32 14C36 19 43 24 49 36C41 33 36 34 32 42C28 34 23 33 15 36Z" fill="#FDE047"/></svg>`,
  eggyparty: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FACC15"/><ellipse cx="32" cy="33" rx="18" ry="21" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/><circle cx="26" cy="31" r="2.8" fill="#18181B"/><circle cx="38" cy="31" r="2.8" fill="#18181B"/><path d="M29 37Q32 40 35 37" stroke="#18181B" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>`,
  gplay: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111827"/><polygon points="20,14 49,32 20,50" fill="#10B981"/><polygon points="20,14 38,32 20,32" fill="#38BDF8"/><polygon points="20,32 38,32 20,50" fill="#F59E0B"/><polygon points="38,32 49,32 20,50" fill="#EF4444"/></svg>`,
  apple: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_apl26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#374151"/><stop offset="100%" stop-color="#111827"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_apl26)"/><path d="M39 33C39 28 43 26 43 26C41 23 37 22 35 22C32 22 30 24 28 24C26 24 24 22 21 22C17 22 14 26 14 32C14 39 19 47 23 47C25 47 26 45 29 45C32 45 33 47 35 47C39 47 43 40 44 37C41 36 39 35 39 33ZM33 19C35 17 35 14 35 13C32 13 30 15 29 17C28 19 28 21 28 22C30 22 32 21 33 19Z" fill="#F9FAFB" transform="translate(3,1)"/></svg>`,
  psn: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#00439C"/><text x="32" y="39" text-anchor="middle" fill="#FFF" font-size="22" font-weight="900" font-family="sans-serif">PS</text></svg>`,
  steam: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_stm26" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#171A21"/><stop offset="100%" stop-color="#2A475E"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_stm26)"/><circle cx="39" cy="24" r="9" fill="none" stroke="#66C0F4" stroke-width="3.5"/><circle cx="23" cy="41" r="6.5" fill="none" stroke="#66C0F4" stroke-width="3.5"/><line x1="28" y1="36" x2="34" y2="30" stroke="#66C0F4" stroke-width="4"/></svg>`,
  razer: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#090D16"/><circle cx="32" cy="32" r="18" fill="none" stroke="#22C55E" stroke-width="3.5"/><path d="M26 24L38 32L26 40" fill="none" stroke="#4ADE80" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  roblox: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#18181B"/><g transform="rotate(14 32 32)"><rect x="17" y="17" width="30" height="30" rx="4" fill="#F4F4F5"/><rect x="28" y="28" width="8" height="8" fill="#18181B"/></g></svg>`,
  xbox: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#107C10"/><circle cx="32" cy="32" r="18" fill="none" stroke="#FFF" stroke-width="3"/><path d="M22 22L42 42M42 22L22 42" stroke="#FFF" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  nintendo: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#E60012"/><rect x="18" y="16" width="11" height="32" rx="5" fill="#FFF"/><rect x="35" y="16" width="11" height="32" rx="5" fill="none" stroke="#FFF" stroke-width="3"/></svg>`,
  netflix: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#090D16"/><path d="M21 15H27L37 49H31L21 15Z" fill="#E50914"/><rect x="21" y="15" width="6" height="34" fill="#B91C1C"/><rect x="37" y="15" width="6" height="34" fill="#B91C1C"/></svg>`,
  spotify: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1DB954"/><path d="M20 26C28 24 37 25 44 29M22 33C28 31 35 32 41 35M24 40C29 39 34 39 38 42" stroke="#090D16" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`,
  discord: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#5865F2"/><rect x="17" y="21" width="30" height="22" rx="9" fill="#FFF"/><circle cx="26" cy="32" r="3" fill="#5865F2"/><circle cx="38" cy="32" r="3" fill="#5865F2"/></svg>`,
  amazon: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111827"/><text x="32" y="34" text-anchor="middle" fill="#FFF" font-size="22" font-weight="900" font-family="sans-serif">a</text><path d="M18 41Q32 49 46 40" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`
};

function getFallbackMonogramSvg(title, seedStr) {
  const palettes = [
    ['#D97706', '#451A03'],
    ['#2563EB', '#1E1B4B'],
    ['#059669', '#064E3B'],
    ['#DC2626', '#450A0A'],
    ['#7C3AED', '#2E1065'],
    ['#0891B2', '#164E63']
  ];
  let hash = 0;
  const s = String(seedStr || title || 'M7');
  for (let i = 0; i < s.length; i++) hash = s.charCodeAt(i) + ((hash << 5) - hash);
  const [c1, c2] = palettes[Math.abs(hash) % palettes.length];
  const words = String(title || 'M7').trim().split(/\s+/);
  const initials = words.length > 1
    ? (words[0][0] + words[1][0]).toUpperCase()
    : String(title || 'M7').slice(0, 2).toUpperCase();

  return `<svg viewBox="0 0 64 64"><defs><linearGradient id="gm_${Math.abs(hash)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#gm_${Math.abs(hash)})"/><rect x="4" y="4" width="56" height="56" rx="13" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/><text x="32" y="39" text-anchor="middle" fill="#FFF" font-size="21" font-weight="900" font-family="sans-serif">${initials}</text></svg>`;
}

const verifiedIconUrls = new Map();
const failedUrls = new Set();
const inFlightGroups = new Set();

try {
  const cachedIcons = JSON.parse(localStorage.getItem(ICON_CACHE_KEY) || '{}');
  if (cachedIcons && typeof cachedIcons === 'object') {
    Object.entries(cachedIcons).forEach(([k, v]) => {
      if (typeof v === 'string' && v.startsWith('https://')) {
        verifiedIconUrls.set(k, v);
      }
    });
  }
} catch (_) {}

function saveVerifiedIconCache() {
  try {
    const obj = {};
    verifiedIconUrls.forEach((v, k) => { obj[k] = v; });
    localStorage.setItem(ICON_CACHE_KEY, JSON.stringify(obj));
  } catch (_) {}
}

function isValidImageSource(src) {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function applyVerifiedIconToDom(groupId, url) {
  document.querySelectorAll(`[data-icon-group="${groupId}"]`).forEach(wrap => {
    const safeTitle = (wrap.getAttribute('data-icon-title') || groupId).replace(/"/g, '&quot;');
    wrap.innerHTML = `<img src="${url}" alt="${safeTitle}" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;border-radius:14px;display:block;" onerror="handleVerifiedImgError(this,'${groupId}')" />`;
  });
}

function handleVerifiedImgError(imgEl, groupId) {
  const badSrc = imgEl?.getAttribute('src');
  if (badSrc) failedUrls.add(badSrc);
  verifiedIconUrls.delete(groupId);
  saveVerifiedIconCache();
  const wrap = imgEl?.parentElement;
  if (wrap) {
    const title = wrap.getAttribute('data-icon-title') || groupId;
    wrap.innerHTML = BRAND_SVGS[groupId] || getFallbackMonogramSvg(title, groupId);
  }
}

function preloadAndVerifyUrl(groupId, url) {
  return new Promise(resolve => {
    if (!isValidImageSource(url) || failedUrls.has(url)) {
      resolve(false);
      return;
    }
    const tester = new Image();
    tester.referrerPolicy = 'no-referrer';
    const timer = setTimeout(() => {
      failedUrls.add(url);
      resolve(false);
    }, 4500);

    tester.onload = () => {
      clearTimeout(timer);
      if (tester.naturalWidth > 16 && tester.naturalHeight > 16) {
        verifiedIconUrls.set(groupId, url);
        saveVerifiedIconCache();
        applyVerifiedIconToDom(groupId, url);
        resolve(true);
      } else {
        failedUrls.add(url);
        resolve(false);
      }
    };
    tester.onerror = () => {
      clearTimeout(timer);
      failedUrls.add(url);
      resolve(false);
    };
    tester.src = url;
  });
}

async function fetchAppStoreIconUrl(groupId, fallbackTitle) {
  const spec = APP_ICON_QUERIES[groupId];
  const term = spec ? spec.term : String(fallbackTitle || '').replace(/[^a-zA-Z0-9\s]/g, '').trim();
  if (!term || term.length < 2) return '';

  const matcher = spec ? spec.match : new RegExp(term.split(/\s+/)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  try {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=software&limit=5`,
      { signal: ctrl.signal }
    );
    clearTimeout(tid);
    if (!res.ok) return '';
    const json = await res.json();
    const results = Array.isArray(json?.results) ? json.results : [];
    const hit = results.find(r => matcher.test(`${r.trackName || ''} ${r.bundleId || ''}`));
    if (!hit) return '';
    const rawArt = hit.artworkUrl512 || hit.artworkUrl100 || '';
    if (!rawArt) return '';
    return rawArt.replace(/100x100bb\.(jpg|png)$/i, '256x256bb.$1');
  } catch (_) {
    return '';
  }
}

async function ensureGroupRealIcon(groupId, title, backendLogoUrl, category) {
  if (verifiedIconUrls.has(groupId) || inFlightGroups.has(groupId)) return;
  inFlightGroups.add(groupId);

  try {
    if (category === 'games' && isValidImageSource(backendLogoUrl) && !failedUrls.has(backendLogoUrl)) {
      const okBackend = await preloadAndVerifyUrl(groupId, backendLogoUrl);
      if (okBackend) return;
    }

    const storeUrl = await fetchAppStoreIconUrl(groupId, title);
    if (storeUrl && !failedUrls.has(storeUrl)) {
      await preloadAndVerifyUrl(groupId, storeUrl);
    }
  } finally {
    inFlightGroups.delete(groupId);
  }
}

function getLogoHtml(groupId, title, backendLogoUrl = '', category = 'games') {
  const safeTitle = String(title || groupId || 'M7').replace(/"/g, '&quot;');
  const cachedUrl = verifiedIconUrls.get(groupId);

  if (cachedUrl && !failedUrls.has(cachedUrl)) {
    return `<div data-icon-group="${groupId}" data-icon-title="${safeTitle}" style="width:100%;height:100%;"><img src="${cachedUrl}" alt="${safeTitle}" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;border-radius:14px;display:block;" onerror="handleVerifiedImgError(this,'${groupId}')" /></div>`;
  }

  ensureGroupRealIcon(groupId, title, backendLogoUrl, category);
  const initialSvg = BRAND_SVGS[groupId] || getFallbackMonogramSvg(title, groupId);
  return `<div data-icon-group="${groupId}" data-icon-title="${safeTitle}" style="width:100%;height:100%;">${initialSvg}</div>`;
}

function sortPackagesSequentially(items) {
  return [...items].sort((a, b) => {
    const na = `${a.name?.en || ''} ${a.name?.ar || ''}`.toLowerCase();
    const nb = `${b.name?.en || ''} ${b.name?.ar || ''}`.toLowerCase();

    const numMatchA = na.match(/(\d+(?:,\d+)*)\s*(uc|diamonds|diamond|cp|coins|coin|points|tokens|stars|\$)/i);
    const numMatchB = nb.match(/(\d+(?:,\d+)*)\s*(uc|diamonds|diamond|cp|coins|coin|points|tokens|stars|\$)/i);

    if (numMatchA && numMatchB) {
      const valA = Number(numMatchA[1].replace(/,/g, ''));
      const valB = Number(numMatchB[1].replace(/,/g, ''));
      if (valA !== valB) return valA - valB;
    }

    return a.sellIQD - b.sellIQD;
  });
}

function buildSubTabs(groupId, items, category) {
  const dict = I18N[currentLang];
  const buckets = new Map();

  const addBucket = (key, label, priority, item) => {
    if (!buckets.has(key)) {
      buckets.set(key, { key, label, priority, items: [] });
    }
    buckets.get(key).items.push(item);
  };

  items.forEach(item => {
    const text = `${item.name?.en || ''} ${item.name?.ar || ''}`.toLowerCase();

    if (category === 'games') {
      if (groupId === 'pubgm') {
        if (text.includes('prime plus')) {
          addBucket('prime_plus', 'Prime Plus', 2, item);
        } else if (/\bprime\b/.test(text)) {
          addBucket('prime', 'Prime', 3, item);
        } else if (/(royale pass|royal pass|\brp\b|elite pass|upgrade|weekly|monthly|membership|sub|pack|bundle|crate|supply|first purchase|bonus)/i.test(text) && !/^\s*شدات ببجي\s+\d+\s*uc\s*$/i.test(item.name?.ar || '')) {
          addBucket('other', dict.subTabOther, 4, item);
        } else {
          addBucket('uc', 'UC', 1, item);
        }
      } else {
        if (/(prime plus)/i.test(text)) {
          addBucket('prime_plus', 'Prime Plus', 2, item);
        } else if (/(pass|weekly|monthly|membership|starlight|twilight|battle pass|supply|sub|elite)/i.test(text)) {
          addBucket('passes', dict.subTabPasses, 2, item);
        } else if (/(bundle|pack|crate|box|chest|card|special)/i.test(text)) {
          addBucket('other', dict.subTabOther, 3, item);
        } else {
          let mainLabel = dict.subTabDirect;
          if (groupId === 'codm') mainLabel = 'CP';
          else if (groupId === 'freefire' || groupId === 'mlbb' || groupId === 'coc' || groupId === 'brawlstars') mainLabel = dict.subTabDiamonds;
          else if (groupId === '8ball' || groupId === 'deltaforce' || groupId === 'efootball') mainLabel = dict.subTabCoins;
          addBucket('main', mainLabel, 1, item);
        }
      }
    } else {
      if (groupId === 'telegram') {
        if (text.includes('premium')) addBucket('premium', 'Premium', 2, item);
        else addBucket('stars', 'Stars ⭐', 1, item);
      } else if (/\b(us|usa)\b/i.test(text)) {
        addBucket('us', 'US 🇺🇸', 1, item);
      } else if (/\b(uae|ae)\b/i.test(text)) {
        addBucket('uae', 'UAE 🇦🇪', 2, item);
      } else if (/\b(tr|turkey)\b/i.test(text)) {
        addBucket('tr', 'TR 🇹🇷', 3, item);
      } else if (/\b(uk|gb)\b/i.test(text)) {
        addBucket('uk', 'UK 🇬🇧', 4, item);
      } else if (/\b(eu|europe)\b/i.test(text)) {
        addBucket('eu', 'EU 🇪🇺', 5, item);
      } else if (/\b(sa|ksa)\b/i.test(text)) {
        addBucket('ksa', 'KSA 🇸🇦', 6, item);
      } else {
        addBucket('global', dict.subTabGlobal, 7, item);
      }
    }
  });

  const sortedTabs = Array.from(buckets.values()).sort((a, b) => a.priority - b.priority);
  sortedTabs.forEach(t => {
    t.items = sortPackagesSequentially(t.items);
  });
  return sortedTabs;
}

const I18N = {
  ar: {
    dir: 'rtl',
    tagline: 'تسليم فوري تلقائي 24/7',
    balanceLabel: 'رصيد المحفظة',
    liveBadge: 'نشط 24/7',
    topupBtn: '+ شحن الرصيد',
    searchPlaceholder: 'ابحث عن لعبة أو بطاقة...',
    tabGames: 'الألعاب',
    tabCards: 'البطاقات',
    tabOrders: 'طلباتي',
    buyBtn: 'شراء',
    packagesAvailable: 'باقة',
    startsFrom: 'من',
    instantGameTag: 'شحن مباشر عبر Player ID ⚡',
    instantCardTag: 'كود / تفعيل فوري ⚡',
    subTabDirect: 'شحن مباشر',
    subTabDiamonds: 'جواهر',
    subTabCoins: 'كوينز',
    subTabPasses: 'عضويات / Pass',
    subTabOther: 'عروض / أخرى',
    subTabGlobal: 'عالمي',
    playerPlaceholder: 'أدخل Player ID أو المعرف الخاص بك',
    confirmBuy: 'تأكيد الشراء ⚡',
    cancel: 'إلغاء',
    topupTitle: 'شحن رصيد المحفظة',
    optSupport: 'شحن سريع عبر الدعم (@M7support) ⚡',
    optUsdt: 'USDT (TRC20) شحن تلقائي ⚡',
    sendReceipt: 'تحقق وشحن تلقائي ⚡',
    verifyingBtn: 'جاري التحقق...',
    emptyItems: 'لا توجد عناصر مطابقة حالياً.',
    emptyOrders: 'لا توجد طلبات سابقة.',
    insufficient: 'رصيدك غير كافٍ، يرجى شحن المحفظة أولاً.',
    orderSuccess: 'تم التسليم بنجاح! الكود / الهدف:\n',
    txRefPlaceholder: 'الصق رقم العملية TxID (Hash) هنا',
    copiedText: 'تم النسخ ✅',
    chatSupportBtn: 'تحدث مع @M7support للشحن السريع ⚡',
    copyIdBtn: 'نسخ رقم حسابك',
    copyAddrBtn: 'نسخ العنوان',
    yourAccountId: 'رقم حسابك:',
    supportDesc: 'للشحن السريع عبر FIB أو Qi Card أو زين كاش، اضغط أدناه للتواصل المباشر مع قسم الشحن السريع:',
    usdtDesc: 'أرسل USDT على شبكة <b>TRON (TRC20)</b> فقط إلى العنوان أدناه، ثم الصق TxID ليتم شحن رصيدك تلقائياً:',
    autoCreditedMsg: 'تمت إضافة الرصيد بنجاح! ✅\nالمبلغ المضاف: ',
    errInvalidTx: 'رقم العملية (TxID) غير صحيح، يرجى لصق Hash التحويل الكامل.',
    errNotFound: 'لم تصل المعاملة بعد أو قيد التأكيد، انتظر 15 ثانية ثم اضغط تحقق مرة أخرى.',
    errUsed: 'تم استخدام هذه المعاملة مسبقاً لشحن الرصيد.',
    errSmall: 'الحد الأدنى للشحن التلقائي هو 0.50 USDT.',
    errExpired: 'هذه المعاملة قديمة جداً ولا يمكن استخدامها.'
  },
  ku: {
    dir: 'rtl',
    tagline: 'گەهاندنا ئۆتۆماتیکی ٢٤/٧',
    balanceLabel: 'بالانسێ جزدانێ تە',
    liveBadge: 'چالاکە ٢٤/٧',
    topupBtn: '+ پڕکرنا بالانسی',
    searchPlaceholder: 'ل یاریەکێ یان کارتەکێ بگەڕە...',
    tabGames: 'یاری',
    tabCards: 'کارت',
    tabOrders: 'داخوازیێن من',
    buyBtn: 'کڕین',
    packagesAvailable: 'پاکێج',
    startsFrom: 'ژ',
    instantGameTag: 'شەحنا ڕاستەوخۆ ب Player ID ⚡',
    instantCardTag: 'کۆد / چالاککرنا ئێکسەر ⚡',
    subTabDirect: 'شەحنا ڕاستەوخۆ',
    subTabDiamonds: 'گەوهەر',
    subTabCoins: 'کۆینز',
    subTabPasses: 'Pass / ئەندامێتی',
    subTabOther: 'ئۆفەر / یێن دی',
    subTabGlobal: 'جیهانی',
    playerPlaceholder: 'کۆدێ یاریکەری یان ئەکاونتی بنڤیسە',
    confirmBuy: 'پشتڕاستکرنا کڕینێ ⚡',
    cancel: 'پەشیمانبوون',
    topupTitle: 'پڕکرنا بالانسێ جزدانێ',
    optSupport: 'شەحنا بلەز ب ڕێکا (@M7support) ⚡',
    optUsdt: 'USDT (TRC20) شەحنا ئۆتۆماتیکی ⚡',
    sendReceipt: 'پشکنین و شەحنا ئۆتۆماتیکی ⚡',
    verifyingBtn: 'دپشکنیت...',
    emptyItems: 'چ بەرهەم نەهاتنە دیتن.',
    emptyOrders: 'چ داخوازیێن بەرێ نینن.',
    insufficient: 'بالانسێ تە تێرا ناکەت، هیڤیە سەرەتا بالانسی پڕ بکە.',
    orderSuccess: 'ب سەرکەفتی هاتە گەهاندن! کۆد / ئامانج:\n',
    txRefPlaceholder: 'TxID (هاشێ حەواڵێ) ل ڤێرە دابنێ',
    copiedText: 'هاتە کۆپیکرن ✅',
    chatSupportBtn: 'پەیوەندی دگەل @M7support بۆ شەحنا بلەز ⚡',
    copyIdBtn: 'کۆپیکرنا ID یێ تە',
    copyAddrBtn: 'کۆپیکرنا ئەدرەسی',
    yourAccountId: 'ID یێ هەژمارا تە:',
    supportDesc: 'بۆ شەحنا بلەز ب FIB یان Qi Card، کلیک ل خوارێ بکە دا ئێکسەر دگەل بەشێ شەحنێ باخڤی:',
    usdtDesc: 'USDT ب تنێ ب تۆڕا <b>TRON (TRC20)</b> بهنێرە بۆ ڤی ئەدرەسێ خوارێ و پاشی TxID دابنێ دا ئێکسەر بالانس زێدە ببیت:',
    autoCreditedMsg: 'بالانس ب سەرکەفتی هاتە زێدەکرن! ✅\nبڕێ زێدەکری: ',
    errInvalidTx: 'TxID دروست نینە، هیڤیە هاشێ حەواڵێ ب تەمامی دابنێ.',
    errNotFound: 'حەواڵە هێشتا نەگەهشتییە یان ل بن پشکنینێ دایە، ١٥ چرکان بگرە و دووبارە کلیک بکە.',
    errUsed: 'ئەڤ TxID بەری نوکە هاتییە بکارئینان.',
    errSmall: 'کێمترین بڕێ شەحنا ئۆتۆماتیکی 0.50 USDT یە.',
    errExpired: 'ئەڤ حەواڵە یا کەڤنە و ناهێتە بکارئینان.'
  },
  en: {
    dir: 'ltr',
    tagline: '24/7 Instant Auto-Delivery',
    balanceLabel: 'Wallet Balance',
    liveBadge: 'Active 24/7',
    topupBtn: '+ Add Funds',
    searchPlaceholder: 'Search games or gift cards...',
    tabGames: 'Games',
    tabCards: 'Cards',
    tabOrders: 'Orders',
    buyBtn: 'Buy',
    packagesAvailable: 'pkgs',
    startsFrom: 'From',
    instantGameTag: 'Direct Player ID Top-Up ⚡',
    instantCardTag: 'Instant Code / Activation ⚡',
    subTabDirect: 'Direct Top-Up',
    subTabDiamonds: 'Diamonds',
    subTabCoins: 'Coins',
    subTabPasses: 'Passes',
    subTabOther: 'Other / Offers',
    subTabGlobal: 'Global',
    playerPlaceholder: 'Enter your Player ID or Username',
    confirmBuy: 'Confirm Purchase ⚡',
    cancel: 'Cancel',
    topupTitle: 'Top Up Wallet Balance',
    optSupport: 'Fast Top-Up via @M7support ⚡',
    optUsdt: 'Auto USDT (TRC20) ⚡',
    sendReceipt: 'Verify & Auto Credit ⚡',
    verifyingBtn: 'Verifying...',
    emptyItems: 'No matching items found.',
    emptyOrders: 'No previous orders.',
    insufficient: 'Insufficient balance. Please add funds first.',
    orderSuccess: 'Delivered successfully! Code / Target:\n',
    txRefPlaceholder: 'Paste transaction TxID (Hash) here',
    copiedText: 'Copied ✅',
    chatSupportBtn: 'Message @M7support for Fast Top-Up ⚡',
    copyIdBtn: 'Copy Your Account ID',
    copyAddrBtn: 'Copy Address',
    yourAccountId: 'Your Account ID:',
    supportDesc: 'For instant top-up via FIB, Qi Card, or local cash, tap below to chat directly with fast support:',
    usdtDesc: 'Send USDT on <b>TRON (TRC20)</b> network only to the address below, then paste your TxID for instant auto-credit:',
    autoCreditedMsg: 'Balance credited automatically! ✅\nAdded amount: ',
    errInvalidTx: 'Invalid TxID format. Please paste the full 64-character transaction hash.',
    errNotFound: 'Transaction not confirmed yet. Wait 15 seconds and tap Verify again.',
    errUsed: 'This transaction hash has already been redeemed.',
    errSmall: 'Minimum auto top-up amount is 0.50 USDT.',
    errExpired: 'This transaction is too old to be redeemed.'
  }
};

function syncTopupMethodOptions() {
  const select = document.getElementById('topupMethod');
  if (!select) return;
  const dict = I18N[currentLang];
  const prev = select.value === 'USDT' ? 'USDT' : 'SUPPORT';
  select.innerHTML = `
    <option value="SUPPORT">${dict.optSupport}</option>
    <option value="USDT">${dict.optUsdt}</option>
  `;
  select.value = prev;
}

function setLang(lang) {
  currentLang = lang;
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = dict.dir;

  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  document.getElementById('searchInput').placeholder = dict.searchPlaceholder;
  document.getElementById('playerIdInput').placeholder = dict.playerPlaceholder;
  syncTopupMethodOptions();
  updateTopupInfo();
  renderContent();
}

function updateWalletUI() {
  const balUsd = Number(storeData?.user?.balance || 0);
  const rate = Number(storeData?.rate || 1700);
  const balIqd = Math.round(balUsd * rate);
  document.getElementById('balIqd').textContent = `${balIqd.toLocaleString()} د.ع`;
  document.getElementById('balUsd').textContent = `${balUsd.toFixed(2)} USDT`;
}

function switchTab(tab) {
  currentTab = tab;
  activeGroupId = null;
  activeSubTab = null;
  ['games', 'cards', 'orders'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('active', t === tab);
  });
  renderContent();
}

function toggleGroup(gId) {
  if (activeGroupId === gId) {
    activeGroupId = null;
    activeSubTab = null;
  } else {
    activeGroupId = gId;
    activeSubTab = null;
  }
  renderContent();
  if (activeGroupId) {
    requestAnimationFrame(() => {
      document.getElementById('activeDrawer')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}

function selectSubTab(subKey) {
  activeSubTab = subKey;
  renderContent();
}

function renderContent() {
  const area = document.getElementById('contentArea');
  const dict = I18N[currentLang];
  const q = document.getElementById('searchInput').value.trim().toLowerCase();

  if (currentTab === 'games' || currentTab === 'cards') {
    const catItems = (storeData.catalog || []).filter(x => x.category === currentTab);

    if (q) {
      const filtered = sortPackagesSequentially(
        catItems.filter(x =>
          (x.name?.ar || '').toLowerCase().includes(q) ||
          (x.name?.ku || '').toLowerCase().includes(q) ||
          (x.name?.en || '').toLowerCase().includes(q)
        )
      );

      if (!filtered.length) {
        area.innerHTML = `<div class="items-list"><div class="item-card"><div class="item-meta">${dict.emptyItems}</div></div></div>`;
        return;
      }

      const subTag = currentTab === 'games' ? dict.instantGameTag : dict.instantCardTag;
      let listHtml = '<div class="items-list">';
      filtered.forEach(item => {
        const title = item.name?.[currentLang] || item.name?.ar || '';
        const enTitle = item.groupTitle?.en || item.name?.en || title;
        const logoHtml = getLogoHtml(item.groupId, enTitle, item.logoUrl || item.image || item.icon, currentTab);
        listHtml += `
          <div class="item-card">
            <div class="item-left">
              <div class="item-icon">${logoHtml}</div>
              <div>
                <div class="item-title">${title}</div>
                <div class="item-meta">${subTag}</div>
              </div>
            </div>
            <div class="item-right">
              <div class="price-iqd">${item.sellIQD.toLocaleString()} د.ع</div>
              <div class="price-usdt">${item.sellUSD.toFixed(2)} USDT</div>
              <button class="btn-buy-sm" onclick="openOrder('${item.id}')">${dict.buyBtn}</button>
            </div>
          </div>`;
      });
      listHtml += '</div>';
      area.innerHTML = listHtml;
      return;
    }

    const groupsMap = new Map();

    catItems.forEach(item => {
      const gKey = getCanonicalGroupKey(item.groupId, item.groupTitle?.en || item.groupTitle?.ar || '');
      const rawImg = item.logoUrl || item.image || item.icon || '';

      if (!groupsMap.has(gKey)) {
        groupsMap.set(gKey, {
          groupId: gKey,
          logoUrl: isValidImageSource(rawImg) ? rawImg.trim() : '',
          groupTitle: item.groupTitle || item.name,
          minIQD: item.sellIQD,
          minUSD: item.sellUSD,
          items: [item],
          seenPkgKeys: new Set([`${String(item.name?.en || item.name?.ar || '').toLowerCase().trim()}::${item.sellIQD}`])
        });
      } else {
        const g = groupsMap.get(gKey);
        const pkgKey = `${String(item.name?.en || item.name?.ar || '').toLowerCase().trim()}::${item.sellIQD}`;
        if (!g.seenPkgKeys.has(pkgKey)) {
          g.seenPkgKeys.add(pkgKey);
          g.items.push(item);
        }
        if (!g.logoUrl && isValidImageSource(rawImg)) g.logoUrl = rawImg.trim();
        if (item.sellIQD < g.minIQD) {
          g.minIQD = item.sellIQD;
          g.minUSD = item.sellUSD;
        }
      }
    });

    const rankMap = currentTab === 'games' ? GAME_POPULARITY : CARD_POPULARITY;
    const groups = Array.from(groupsMap.values()).sort((a, b) => {
      const rankA = rankMap[a.groupId] || 999;
      const rankB = rankMap[b.groupId] || 999;
      if (rankA !== rankB) return rankA - rankB;
      return a.minIQD - b.minIQD;
    });

    if (!groups.length) {
      area.innerHTML = `<div class="items-list"><div class="item-card"><div class="item-meta">${dict.emptyItems}</div></div></div>`;
      return;
    }

    let gridHtml = '<div class="apps-grid">';
    const subTag = currentTab === 'games' ? dict.instantGameTag : dict.instantCardTag;

    for (let i = 0; i < groups.length; i += 3) {
      const row = groups.slice(i, i + 3);
      let selectedGroupInRow = null;

      row.forEach(g => {
        const isSelected = g.groupId === activeGroupId;
        if (isSelected) selectedGroupInRow = g;
        const gTitle = g.groupTitle?.[currentLang] || g.groupTitle?.ar || g.groupId;
        const enTitle = g.groupTitle?.en || gTitle;
        const logoHtml = getLogoHtml(g.groupId, enTitle, g.logoUrl, currentTab);

        gridHtml += `
          <div class="app-tile ${isSelected ? 'selected' : ''}" onclick="toggleGroup('${g.groupId}')">
            <div class="tile-logo-wrap">${logoHtml}</div>
            <div class="tile-name">${gTitle}</div>
            <div class="tile-price">${dict.startsFrom} ${g.minIQD.toLocaleString()} د.ع</div>
          </div>`;
      });

      if (selectedGroupInRow) {
        const gTitle = selectedGroupInRow.groupTitle?.[currentLang] || selectedGroupInRow.groupTitle?.ar || '';
        const enTitle = selectedGroupInRow.groupTitle?.en || gTitle;
        const miniLogo = getLogoHtml(selectedGroupInRow.groupId, enTitle, selectedGroupInRow.logoUrl, currentTab);
        const subTabs = buildSubTabs(selectedGroupInRow.groupId, selectedGroupInRow.items, currentTab);

        const currentSubObj = subTabs.find(t => t.key === activeSubTab) || subTabs[0];
        if (!activeSubTab && currentSubObj) activeSubTab = currentSubObj.key;
        const orderedItems = currentSubObj ? currentSubObj.items : sortPackagesSequentially(selectedGroupInRow.items);

        let subTabsHtml = '';
        if (subTabs.length > 1) {
          subTabsHtml = '<div class="sub-tabs-bar">';
          subTabs.forEach(st => {
            const isAct = st.key === currentSubObj.key;
            subTabsHtml += `<button class="sub-tab-btn ${isAct ? 'active' : ''}" onclick="selectSubTab('${st.key}')">${st.label} (${st.items.length})</button>`;
          });
          subTabsHtml += '</div>';
        }

        gridHtml += `
          <div class="inline-drawer" id="activeDrawer">
            <div class="drawer-header">
              <div class="drawer-title-wrap">
                <div class="drawer-mini-logo">${miniLogo}</div>
                <div>
                  <div class="drawer-title">${gTitle}</div>
                  <div class="drawer-sub">${selectedGroupInRow.items.length} ${dict.packagesAvailable} • ${subTag}</div>
                </div>
              </div>
              <button class="drawer-close-btn" onclick="toggleGroup('${selectedGroupInRow.groupId}')">✕</button>
            </div>
            ${subTabsHtml}
            <div class="drawer-packages">`;

        orderedItems.forEach(item => {
          const itemTitle = item.name?.[currentLang] || item.name?.ar || '';
          gridHtml += `
            <div class="item-card">
              <div class="item-left">
                <div>
                  <div class="item-title">${itemTitle}</div>
                  <div class="item-meta">${item.sellUSD.toFixed(2)} USDT</div>
                </div>
              </div>
              <div class="item-right" style="display:flex;align-items:center;gap:10px;">
                <div class="price-iqd">${item.sellIQD.toLocaleString()} د.ع</div>
                <button class="btn-buy-sm" onclick="openOrder('${item.id}')">${dict.buyBtn}</button>
              </div>
            </div>`;
        });

        gridHtml += `</div></div>`;
      }
    }

    gridHtml += '</div>';
    area.innerHTML = gridHtml;
  } else if (currentTab === 'orders') {
    if (!storeData.orders || !storeData.orders.length) {
      area.innerHTML = `<div class="items-list"><div class="item-card"><div class="item-meta">${dict.emptyOrders}</div></div></div>`;
      return;
    }
    let ordHtml = '<div class="items-list">';
    storeData.orders.forEach(o => {
      const iqd = o.paidIQD || Math.round(Number(o.paidUSD) * storeData.rate);
      ordHtml += `
        <div class="item-card">
          <div class="item-left">
            <div class="item-icon" style="background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.3);font-size:18px;">✅</div>
            <div>
              <div class="item-title">${o.productName}</div>
              <div class="item-meta" style="color:#FFF;user-select:all;">${o.targetId}</div>
            </div>
          </div>
          <div class="item-right">
            <div class="price-iqd">${iqd.toLocaleString()} د.ع</div>
            <div class="price-usdt">${Number(o.paidUSD).toFixed(2)} USDT</div>
          </div>
        </div>`;
    });
    ordHtml += '</div>';
    area.innerHTML = ordHtml;
  }
}

function openOrder(id) {
  const dict = I18N[currentLang];
  const item = storeData.catalog.find(x => x.id === id);
  if (!item) return;

  if (storeData.user.balance < item.sellUSD) {
    alert(dict.insufficient);
    openTopup();
    return;
  }

  selectedItem = { id, needsPlayerId: Boolean(item.needsPlayerId) };
  const title = item.name?.[currentLang] || item.name?.ar || '';
  document.getElementById('orderModalTitle').textContent = title;
  document.getElementById('orderModalPrice').innerHTML = `<b>${item.sellIQD.toLocaleString()} د.ع</b>  •  <b>${item.sellUSD.toFixed(2)} USDT</b>`;

  const pInput = document.getElementById('playerIdInput');
  pInput.value = '';
  pInput.style.display = selectedItem.needsPlayerId ? 'block' : 'none';
  document.getElementById('orderModal').classList.add('open');
}

async function confirmOrder() {
  if (!selectedItem) return;
  const dict = I18N[currentLang];
  const playerId = document.getElementById('playerIdInput').value.trim();

  const res = await fetch('/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tgId: storeData.user.tgId,
      productId: selectedItem.id,
      playerId
    })
  });

  const data = await res.json();
  closeModals();
  if (data.success) {
    alert(dict.orderSuccess + data.delivered);
    await initApp(true);
  } else {
    alert('Error: ' + (data.error || 'Failed'));
  }
}

function copyTextSafe(text, btnEl) {
  const dict = I18N[currentLang];
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  if (btnEl) {
    const oldText = btnEl.textContent;
    btnEl.textContent = dict.copiedText;
    setTimeout(() => { btnEl.textContent = oldText; }, 1600);
  }
}

function openSupportTopup() {
  const uid = String(storeData?.user?.tgId || tg?.initDataUnsafe?.user?.id || '');
  if (uid && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(uid).catch(() => {});
  }
  const url = `https://t.me/${SUPPORT_USERNAME}`;
  if (tg && typeof tg.openTelegramLink === 'function') {
    tg.openTelegramLink(url);
  } else {
    window.open(url, '_blank');
  }
}

function openTopup() {
  syncTopupMethodOptions();
  updateTopupInfo();
  document.getElementById('topupModal').classList.add('open');
}

function updateTopupInfo() {
  const dict = I18N[currentLang];
  const methodEl = document.getElementById('topupMethod');
  const method = methodEl ? methodEl.value : 'SUPPORT';
  const amtInput = document.getElementById('topupAmountInput');
  const refInput = document.getElementById('topupRefInput');
  const box = document.getElementById('paymentDetailsBox');
  const submitBtn = document.querySelector('#topupModal button[onclick*="submitTopup"]');

  if (amtInput) amtInput.style.display = 'none';

  if (method === 'SUPPORT') {
    const uid = String(storeData?.user?.tgId || tg?.initDataUnsafe?.user?.id || '—');
    if (refInput) refInput.style.display = 'none';
    if (submitBtn) submitBtn.style.display = 'none';

    box.innerHTML = `
      <div style="line-height:1.6;">
        <div style="margin-bottom:8px;">${dict.supportDesc}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.06);padding:8px 12px;border-radius:10px;margin-bottom:10px;">
          <span>${dict.yourAccountId} <b style="color:#FACC15;user-select:all;">${uid}</b></span>
          <button type="button" onclick="copyTextSafe('${uid}', this)" style="background:rgba(250,204,21,0.18);color:#FACC15;border:1px solid rgba(250,204,21,0.4);border-radius:8px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;">${dict.copyIdBtn}</button>
        </div>
        <button type="button" onclick="openSupportTopup()" style="width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#FACC15,#F59E0B);color:#090D16;font-weight:900;font-size:14px;cursor:pointer;">
          ${dict.chatSupportBtn}
        </button>
      </div>
    `;
  } else {
    if (refInput) {
      refInput.style.display = 'block';
      refInput.placeholder = dict.txRefPlaceholder;
    }
    if (submitBtn) {
      submitBtn.style.display = '';
      submitBtn.disabled = false;
      submitBtn.textContent = dict.sendReceipt;
    }

    box.innerHTML = `
      <div style="line-height:1.6;">
        <div style="margin-bottom:8px;">${dict.usdtDesc}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,255,255,0.06);padding:9px 12px;border-radius:10px;">
          <span style="font-size:11.5px;word-break:break-all;color:#FACC15;font-weight:800;user-select:all;">${USDT_TRC20_ADDRESS}</span>
          <button type="button" onclick="copyTextSafe('${USDT_TRC20_ADDRESS}', this)" style="flex-shrink:0;background:rgba(250,204,21,0.18);color:#FACC15;border:1px solid rgba(250,204,21,0.4);border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;">${dict.copyAddrBtn}</button>
        </div>
      </div>
    `;
  }
}

async function submitTopup() {
  const dict = I18N[currentLang];
  const refInput = document.getElementById('topupRefInput');
  const submitBtn = document.querySelector('#topupModal button[onclick*="submitTopup"]');
  const txRef = refInput ? refInput.value.trim() : '';

  if (!txRef) {
    alert(dict.errInvalidTx);
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = dict.verifyingBtn;
  }

  try {
    const res = await fetch('/api/deposit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tgId: storeData.user.tgId,
        method: 'USDT',
        txRef
      })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof data.balance === 'number') {
        storeData.user.balance = data.balance;
        updateWalletUI();
      }
      if (refInput) refInput.value = '';
      closeModals();
      alert(`${dict.autoCreditedMsg}${Number(data.amountIQD).toLocaleString()} د.ع (${Number(data.amountUSD).toFixed(2)} USDT)`);
      await initApp(true);
    } else {
      const errMap = {
        INVALID_TXID: dict.errInvalidTx,
        TX_NOT_FOUND_YET: dict.errNotFound,
        TX_ALREADY_USED: dict.errUsed,
        AMOUNT_TOO_SMALL: dict.errSmall,
        TX_EXPIRED: dict.errExpired
      };
      alert(errMap[data.error] || ('Error: ' + (data.error || 'Failed')));
    }
  } catch (_) {
    alert(dict.errNotFound);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = dict.sendReceipt;
    }
  }
}

function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
}

async function initApp(forceRender = false, retryCount = 0) {
  try {
    const tgUser = tg?.initDataUnsafe?.user || { id: 'demo_user_1', first_name: 'Guest' };
    const res = await fetch('/api/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tgId: String(tgUser.id),
        name: tgUser.first_name,
        username: tgUser.username || ''
      })
    });
    const data = await res.json();
    if (res.ok && data && data.user) {
      const normalized = normalizeCatalogItems(data.catalog);
      const newCatalog = normalized.length ? normalized : storeData.catalog;
      const newOrders = Array.isArray(data.orders) ? data.orders : [];
      const catalogChanged = JSON.stringify(newCatalog) !== JSON.stringify(storeData.catalog);
      const ordersChanged = JSON.stringify(newOrders) !== JSON.stringify(storeData.orders);

      storeData = {
        user: data.user || { balance: 0 },
        catalog: newCatalog,
        orders: newOrders,
        rate: data.rate || 1700
      };

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(storeData));
      } catch (_) {}

      updateWalletUI();
      if (forceRender || catalogChanged || ordersChanged) {
        renderContent();
      }
    } else if (retryCount < 2) {
      setTimeout(() => initApp(true, retryCount + 1), 2200);
    }
  } catch (e) {
    if (retryCount < 2) {
      setTimeout(() => initApp(true, retryCount + 1), 2200);
    }
  }
}

updateWalletUI();
setLang('ar');
initApp();
