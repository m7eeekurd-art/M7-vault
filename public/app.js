const tg = window.Telegram?.WebApp;
if (tg) { tg.expand(); tg.ready(); }

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    document.getElementById('introSplash')?.classList.add('hide');
  }, 1900);
});

let currentLang = 'ar';
let currentTab = 'games';
let activeGroupId = null;
let storeData = { user: { balance: 0 }, catalog: [], orders: [], rate: 1700 };
let selectedItem = null;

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
    viewPackages: 'عرض الباقات',
    packagesAvailable: 'باقة متوفرة',
    startsFrom: 'تبدأ من',
    backBtn: '← رجوع',
    instantGameTag: 'شحن مباشر عبر Player ID ⚡',
    instantCardTag: 'كود رقمي فوري ⚡',
    playerPlaceholder: 'أدخل Player ID الخاص بك',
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
    viewPackages: 'دیتنا پاکێجان',
    packagesAvailable: 'پاکێج بەردەستن',
    startsFrom: 'دەستپێدکەت ژ',
    backBtn: '← زڤڕین',
    instantGameTag: 'شەحنا ڕاستەوخۆ ب Player ID ⚡',
    instantCardTag: 'کۆدێ دیجیتاڵی یێ ئێکسەر ⚡',
    playerPlaceholder: 'کۆدێ یاریکەری (Player ID) بنڤیسە',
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
    viewPackages: 'View Packages',
    packagesAvailable: 'packages',
    startsFrom: 'From',
    backBtn: '← Back',
    instantGameTag: 'Direct Player ID Top-Up ⚡',
    instantCardTag: 'Instant Digital Code ⚡',
    playerPlaceholder: 'Enter your Player ID',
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
  ['games', 'cards', 'orders'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('active', t === tab);
  });
  renderContent();
}

function openGroup(gId) {
  activeGroupId = gId;
  renderContent();
}

function closeGroup() {
  activeGroupId = null;
  renderContent();
}

function renderContent() {
  const area = document.getElementById('contentArea');
  const dict = I18N[currentLang];
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  area.innerHTML = '';

  if (currentTab === 'games' || currentTab === 'cards') {
    const catItems = (storeData.catalog || [])
      .filter(x => x.category === currentTab)
      .sort((a, b) => a.sellIQD - b.sellIQD);

    if (q || activeGroupId) {
      const filtered = catItems.filter(x => {
        if (activeGroupId && !q) return x.groupId === activeGroupId;
        return (
          (x.name.ar || '').toLowerCase().includes(q) ||
          (x.name.ku || '').toLowerCase().includes(q) ||
          (x.name.en || '').toLowerCase().includes(q)
        );
      });

      if (activeGroupId && !q) {
        const sample = filtered[0];
        const gTitle = sample ? (sample.groupTitle[currentLang] || sample.groupTitle.ar) : '';
        area.innerHTML += `
          <div class="group-header-bar">
            <span class="group-header-title">${sample?.icon || ''} ${gTitle}</span>
            <button class="btn-back-group" onclick="closeGroup()">${dict.backBtn}</button>
          </div>`;
      }

      if (!filtered.length) {
        area.innerHTML += `<div class="item-card"><div class="item-meta">${dict.emptyItems}</div></div>`;
        return;
      }

      const subTag = currentTab === 'games' ? dict.instantGameTag : dict.instantCardTag;
      filtered.forEach(item => {
        const title = item.name[currentLang] || item.name.ar;
        area.innerHTML += `
          <div class="item-card">
            <div class="item-left">
              <div class="item-icon">${item.icon || '⚡'}</div>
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
      return;
    }

    const groupsMap = new Map();
    catItems.forEach(item => {
      if (!groupsMap.has(item.groupId)) {
        groupsMap.set(item.groupId, {
          groupId: item.groupId,
          icon: item.icon || '🎮',
          groupTitle: item.groupTitle,
          minIQD: item.sellIQD,
          minUSD: item.sellUSD,
          count: 1
        });
      } else {
        const g = groupsMap.get(item.groupId);
        g.count += 1;
        if (item.sellIQD < g.minIQD) {
          g.minIQD = item.sellIQD;
          g.minUSD = item.sellUSD;
        }
      }
    });

    const groups = Array.from(groupsMap.values()).sort((a, b) => a.minIQD - b.minIQD);
    if (!groups.length) {
      area.innerHTML = `<div class="item-card"><div class="item-meta">${dict.emptyItems}</div></div>`;
      return;
    }

    groups.forEach(g => {
      const gTitle = g.groupTitle[currentLang] || g.groupTitle.ar;
      area.innerHTML += `
        <div class="item-card clickable" onclick="openGroup('${g.groupId}')">
          <div class="item-left">
            <div class="item-icon">${g.icon}</div>
            <div>
              <div class="item-title">${gTitle}</div>
              <div class="item-meta">${g.count} ${dict.packagesAvailable} • ${dict.startsFrom} ${g.minIQD.toLocaleString()} د.ع</div>
            </div>
          </div>
          <div class="item-right">
            <div class="price-iqd">${g.minIQD.toLocaleString()} د.ع</div>
            <div class="price-usdt">${g.minUSD.toFixed(2)} USDT</div>
            <button class="btn-buy-sm">${dict.viewPackages}</button>
          </div>
        </div>`;
    });
  } else if (currentTab === 'orders') {
    if (!storeData.orders || !storeData.orders.length) {
      area.innerHTML = `<div class="item-card"><div class="item-meta">${dict.emptyOrders}</div></div>`;
      return;
    }
    storeData.orders.forEach(o => {
      const iqd = o.paidIQD || Math.round(Number(o.paidUSD) * storeData.rate);
      area.innerHTML += `
        <div class="item-card">
          <div class="item-left">
            <div class="item-icon">✅</div>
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
  const title = item.name[currentLang] || item.name.ar;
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
    await initApp();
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

async function initApp() {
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
      storeData = {
        user: data.user || { balance: 0 },
        catalog: Array.isArray(data.catalog) ? data.catalog : [],
        orders: Array.isArray(data.orders) ? data.orders : [],
        rate: data.rate || 1700
      };
    }
  } catch (e) {
    console.error('Init error:', e);
  }
  updateWalletUI();
  renderContent();
}

setLang('ar');
initApp();
