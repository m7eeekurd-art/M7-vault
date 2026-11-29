const tg = window.Telegram?.WebApp;
if (tg) { tg.expand(); tg.ready(); }

const CACHE_KEY = 'M7_VAULT_CACHE_V23';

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

const REAL_APP_IMAGES = {
  pubgm: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/42/85/12/42851214-2c6f-6c7a-635a-9559134572d4/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  pubgm_voucher: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/42/85/12/42851214-2c6f-6c7a-635a-9559134572d4/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  freefire: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/68/97/20/68972017-2b5a-4788-5241-6b81c45661a1/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  '8ball': 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/4c/06/78/4c067850-454b-5e9f-5b3d-99a01b6c52e2/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  deltaforce: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/0f/07/33/0f073399-9806-5321-4628-694d05964f71/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  codm: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/7b/56/99/7b569918-b55d-476d-6e28-2353f06d9702/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  mlbb: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/69/3e/76/693e7694-119d-7193-4e28-7e649f77193c/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  eafc: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/e6/29/10/e6291014-8338-6694-41d5-5d2254d11035/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  efootball: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/13/79/4b/13794b8c-892c-9848-6545-8c04b9794c66/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  valorant: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Valorant_logo_-_pink_color_version.svg/256px-Valorant_logo_-_pink_color_version.svg.png',
  farlight: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/57/93/11/5793112d-84a0-6e8e-2a4a-55682a45224c/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  genshin: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/8d/76/05/8d760540-264e-8542-5026-9830157e4e21/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  hok: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/a7/74/2c/a7742c33-37f7-368c-7244-16927467b875/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  coc: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/2b/97/0c/2b970c03-5703-0e8b-37f4-592616268356/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  brawlstars: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/37/d6/8e/37d68e0f-946c-4a62-6f9c-141b87d6516d/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  clashroyale: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/e4/2e/35/e42e3545-8754-6086-4918-969f88d3b37a/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  telegram: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/8d/14/80/8d148078-8437-6527-4605-605b665d1a9c/AppIcon-0-0-1x_U007emarketing-0-7-0-85-220.png/256x256bb.jpg',
  gplay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Google_Play_Arrow_logo.svg/256px-Google_Play_Arrow_logo.svg.png',
  apple: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/256px-Apple_logo_black.svg.png',
  psn: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/PlayStation_logo.svg/256px-PlayStation_logo.svg.png',
  steam: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Steam_icon_logo.svg/256px-Steam_icon_logo.svg.png',
  roblox: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Roblox_player_icon_black.svg/256px-Roblox_player_icon_black.svg.png',
  xbox: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Xbox_one_logo.svg/256px-Xbox_one_logo.svg.png',
  nintendo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Nintendo.svg/256px-Nintendo.svg.png',
  netflix: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/256px-Netflix_2015_logo.svg.png',
  spotify: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Spotify_logo_without_text.svg/256px-Spotify_logo_without_text.svg.png',
  discord: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Discord_Color_Logo.svg/256px-Discord_Color_Logo.svg.png',
  amazon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/256px-Amazon_logo.svg.png'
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
  if (combined.includes('eafc') || combined.includes('ea fc') || combined.includes('ea sports fc') || combined.includes('fc 24') || combined.includes('fc24') || combined.includes('fc 25') || combined.includes('fifa')) return 'eafc';
  if (combined.includes('telegram') || combined.includes('tg stars')) return 'telegram';
  if (combined.includes('pubg') && (combined.includes('voucher') || combined.includes('code') || combined.includes('pin'))) return 'pubgm_voucher';
  if (combined.includes('pubg')) return 'pubgm';
  if (combined.includes('free fire') || combined.includes('freefire')) return 'freefire';
  if (combined.includes('8 ball') || combined.includes('8ball')) return '8ball';
  if (combined.includes('delta force')) return 'deltaforce';
  if (combined.includes('call of duty') || combined.includes('codm')) return 'codm';
  if (combined.includes('mobile legends') || combined.includes('mlbb')) return 'mlbb';
  if (combined.includes('valorant')) return 'valorant';
  if (combined.includes('farlight')) return 'farlight';
  if (combined.includes('google play') || combined.includes('gplay')) return 'gplay';
  if (combined.includes('apple') || combined.includes('itunes')) return 'apple';
  if (combined.includes('steam')) return 'steam';
  if (combined.includes('playstation') || combined.includes('psn')) return 'psn';
  if (combined.includes('razer')) return 'razer';
  if (combined.includes('roblox')) return 'roblox';
  if (combined.includes('xbox')) return 'xbox';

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
  farlight: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_fl26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F97316"/><stop offset="100%" stop-color="#1E293B"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_fl26)"/><path d="M18 17H48L43 25H27V30H40L36 37H27V47H18V17Z" fill="#FFF"/><text x="45" y="48" text-anchor="middle" fill="#38BDF8" font-size="12" font-weight="900" font-family="sans-serif">84</text></svg>`,
  gplay: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111827"/><polygon points="20,14 49,32 20,50" fill="#10B981"/><polygon points="20,14 38,32 20,32" fill="#38BDF8"/><polygon points="20,32 38,32 20,50" fill="#F59E0B"/><polygon points="38,32 49,32 20,50" fill="#EF4444"/></svg>`,
  apple: `<svg viewBox="0 0 64 64"><defs><linearGradient id="g_apl26" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#374151"/><stop offset="100%" stop-color="#111827"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g_apl26)"/><path d="M39 33C39 28 43 26 43 26C41 23 37 22 35 22C32 22 30 24 28 24C26 24 24 22 21 22C17 22 14 26 14 32C14 39 19 47 23 47C25 47 26 45 29 45C32 45 33 47 35 47C39 47 43 40 44 37C41 36 39 35 39 33ZM33 19C35 17 35 14 35 13C32 13 30 15 29 17C28 19 28 21 28 22C30 22 32 21 33 19Z" fill="#F9FAFB" transform="translate(3,1)"/></svg>`,
  psn: `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#00439C"/><text x="32" y="39" text-anchor="middle" fill="#FFF" font-size="22" font-weight="900" font-family="sans-serif">PS</text></svg>`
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

function isValidImageSource(src) {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

function getLogoHtml(groupId, title, logoUrl = '') {
  const safeTitle = String(title || groupId || 'M7').replace(/"/g, '&quot;');
  const fallbackHtml = (BRAND_SVGS[groupId] || getFallbackMonogramSvg(safeTitle, groupId)).replace(/"/g, '&quot;');
  const chosenUrl = isValidImageSource(logoUrl) ? logoUrl.trim() : REAL_APP_IMAGES[groupId];

  if (!chosenUrl) {
    return BRAND_SVGS[groupId] || getFallbackMonogramSvg(safeTitle, groupId);
  }

  return `<img src="${chosenUrl}" alt="${safeTitle}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:14px;display:block;" onerror="this.outerHTML=&quot;${fallbackHtml}&quot;;" />`;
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
    sendReceipt: 'إرسال الطلب ✅',
    emptyItems: 'لا توجد عناصر مطابقة حالياً.',
    emptyOrders: 'لا توجد طلبات سابقة.',
    insufficient: 'رصيدك غير كافٍ، يرجى شحن المحفظة أولاً.',
    orderSuccess: 'تم التسليم بنجاح! الكود / الهدف:\n',
    topupSent: 'تم إرسال طلب الشحن للإدارة، سيضاف الرصيد خلال دقائق.',
    iqdInputPlaceholder: 'أدخل المبلغ بالدينار العراقي (مثلاً 17000)',
    usdtInputPlaceholder: 'أدخل المبلغ بعملة USDT (مثلاً 10)',
    refPlaceholder: 'رقم الحوالة أو الملاحظة',
    payFib: 'حول المبلغ بالدينار إلى حساب FIB:\n<b>0750 XXX XXXX</b>',
    payQi: 'حول المبلغ بالدينار إلى ماستر كارد Qi Card:\n<b>XXXX XXXX XXXX XXXX</b>',
    payUsdt: 'أرسل USDT (BEP20 / TRC20) إلى:\n<b>TYourWalletAddressHere</b>'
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
    sendReceipt: 'هنارتنا داخوازیێ ✅',
    emptyItems: 'چ بەرهەم نەهاتنە دیتن.',
    emptyOrders: 'چ داخوازیێن بەرێ نینن.',
    insufficient: 'بالانسێ تە تێرا ناکەت، هیڤیە سەرەتا بالانسی پڕ بکە.',
    orderSuccess: 'ب سەرکەفتی هاتە گەهاندن! کۆد / ئامانج:\n',
    topupSent: 'داخوازا پڕکرنا بالانسی بۆ ئەدمینی هاتە هنارتن.',
    iqdInputPlaceholder: 'بڕێ پارەی ب دینار بنڤیسە (بۆ نموونە 17000)',
    usdtInputPlaceholder: 'بڕێ USDT بنڤیسە (بۆ نموونە 10)',
    refPlaceholder: 'ژمارا حەواڵێ یان تێبینی',
    payFib: 'پارەی ب دینار بهنێرە بۆ حسابێ FIB:\n<b>0750 XXX XXXX</b>',
    payQi: 'پارەی ب دینار بهنێرە بۆ ماستەر کاردا Qi Card:\n<b>XXXX XXXX XXXX XXXX</b>',
    payUsdt: 'USDT (BEP20 / TRC20) بهنێرە بۆ:\n<b>TYourWalletAddressHere</b>'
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
    sendReceipt: 'Submit Request ✅',
    emptyItems: 'No matching items found.',
    emptyOrders: 'No previous orders.',
    insufficient: 'Insufficient balance. Please add funds first.',
    orderSuccess: 'Delivered successfully! Code / Target:\n',
    topupSent: 'Top-up request sent. Balance will be credited shortly.',
    iqdInputPlaceholder: 'Enter amount in IQD (e.g. 17000)',
    usdtInputPlaceholder: 'Enter amount in USDT (e.g. 10)',
    refPlaceholder: 'Transaction ID or note',
    payFib: 'Transfer IQD to FIB Account:\n<b>0750 XXX XXXX</b>',
    payQi: 'Transfer IQD to Qi Card / MasterCard:\n<b>XXXX XXXX XXXX XXXX</b>',
    payUsdt: 'Send USDT (BEP20 / TRC20) to:\n<b>TYourWalletAddressHere</b>'
  }
};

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
  document.getElementById('topupRefInput').placeholder = dict.refPlaceholder;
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
        const logoHtml = getLogoHtml(item.groupId, title, item.logoUrl);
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

      if (!groupsMap.has(gKey)) {
        groupsMap.set(gKey, {
          groupId: gKey,
          logoUrl: isValidImageSource(item.logoUrl) ? item.logoUrl.trim() : '',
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
        if (!g.logoUrl && isValidImageSource(item.logoUrl)) g.logoUrl = item.logoUrl.trim();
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
        const logoHtml = getLogoHtml(g.groupId, gTitle, g.logoUrl);

        gridHtml += `
          <div class="app-tile ${isSelected ? 'selected' : ''}" onclick="toggleGroup('${g.groupId}')">
            <div class="tile-logo-wrap">${logoHtml}</div>
            <div class="tile-name">${gTitle}</div>
            <div class="tile-price">${dict.startsFrom} ${g.minIQD.toLocaleString()} د.ع</div>
          </div>`;
      });

      if (selectedGroupInRow) {
        const gTitle = selectedGroupInRow.groupTitle?.[currentLang] || selectedGroupInRow.groupTitle?.ar || '';
        const miniLogo = getLogoHtml(selectedGroupInRow.groupId, gTitle, selectedGroupInRow.logoUrl);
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

function openTopup() {
  updateTopupInfo();
  document.getElementById('topupModal').classList.add('open');
}

function updateTopupInfo() {
  const dict = I18N[currentLang];
  const method = document.getElementById('topupMethod').value;
  const amtInput = document.getElementById('topupAmountInput');
  const val = Number(amtInput.value || 0);

  amtInput.placeholder = method === 'USDT' ? dict.usdtInputPlaceholder : dict.iqdInputPlaceholder;

  let baseInfo = method === 'FIB' ? dict.payFib : method === 'QiCard' ? dict.payQi : dict.payUsdt;
  if (val > 0) {
    if (method === 'USDT') {
      const iqd = Math.round(val * storeData.rate);
      baseInfo += `<br>= <b>${iqd.toLocaleString()} د.ع</b>`;
    } else {
      const usd = (val / storeData.rate).toFixed(2);
      baseInfo += `<br>= <b>${usd} USDT</b>`;
    }
  }
  document.getElementById('paymentDetailsBox').innerHTML = baseInfo;
}

async function submitTopup() {
  const dict = I18N[currentLang];
  const method = document.getElementById('topupMethod').value;
  const amountInput = Number(document.getElementById('topupAmountInput').value);
  const txRef = document.getElementById('topupRefInput').value.trim();

  if (!amountInput || amountInput <= 0) return;

  const res = await fetch('/api/deposit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tgId: storeData.user.tgId, method, amountInput, txRef })
  });

  const data = await res.json();
  closeModals();
  if (data.success) alert(dict.topupSent);
}

function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
}

async function initApp(forceRender = false) {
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
    }
  } catch (e) {
    console.error('Init error:', e);
  }
}

updateWalletUI();
setLang('ar');
initApp();
