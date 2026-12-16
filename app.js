/* 久印良品 会計 app */
(function () {
  'use strict';

  var OPERATORS = ['unknown', '生物', 'york', 'gest1', 'gest2'];

  var PRODUCTS = [
    // 左ページ（1枚目）
    { id: 'tee-lapwing', page: 0, name: 'Lapwing tee', note: 'white', variant: 'white', price: 3500, img: 'tee-lapwing.png' },
    { id: 'tee-grus', page: 0, name: 'Grus tee', note: 'black', variant: 'black', price: 3500, img: 'tee-grus.png' },
    { id: 'tee-cygnet', page: 0, name: 'Cygnet tee', note: 'white', variant: 'white', price: 3500, img: 'tee-cygnet.png' },
    { id: 'tote-bag', page: 0, name: 'Tote Bag', note: '', variant: '', price: 2000, img: 'tote-bag.png' },
    { id: 'folder', page: 0, name: 'Folder', note: '', variant: '', price: 500, img: 'folder.png' },
    { id: 'note', page: 0, name: 'Note', note: '', variant: '', price: 500, img: 'note.png' },
    { id: 'cut-grus', page: 0, name: 'cut sticker', note: 'Grus', variant: 'Grus', price: 300, img: 'cut-grus.png' },
    { id: 'cut-lapwing', page: 0, name: 'cut sticker', note: 'Lapwing', variant: 'Lapwing', price: 300, img: 'cut-lapwing.png' },
    { id: 'cut-grus-lapwing', page: 0, name: 'cut sticker', note: 'Grus & Lapwing', variant: 'Grus & Lapwing', price: 300, img: 'cut-grus-lapwing.png' },
    { id: 'kiss-cut-l', page: 0, name: 'kiss-cut sticker', note: '', variant: '', price: 300, img: 'kiss-cut-l.png' },
    { id: 'mini-cut', page: 0, name: 'mini-cut sticker', note: '', variant: '', price: 300, img: 'mini-cut.png' },
    { id: 'cheki', page: 0, name: '直筆サイン入りチェキ', note: '間牙みつき', variant: '間牙みつき', price: 800, img: 'cheki.png' },
    { id: 'cut-mitsuki-a', page: 0, name: 'cut sticker', note: '間牙みつき ①', variant: '間牙みつき ①', price: 500, img: 'cut-mitsuki-a.png' },
    { id: 'cut-mitsuki-b', page: 0, name: 'cut sticker', note: '間牙みつき ②', variant: '間牙みつき ②', price: 500, img: 'cut-mitsuki-b.png' },
    { id: 'cut-mitsuki-c', page: 0, name: 'cut sticker', note: '間牙みつき ③', variant: '間牙みつき ③', price: 500, img: 'cut-mitsuki-c.png' },
    // 右ページ（2枚目）
    { id: 'postcard-set', page: 1, name: '6-Piece Postcard Set', note: '6枚セット', variant: '', price: 500, img: 'postcard-set.png', wide: true },
    { id: 'mug', page: 1, name: 'KUJI Mug', note: '', variant: '', price: 1000, img: 'mug.png' },
    { id: 'acrylic-block', page: 1, name: 'Acrylic Block', note: 'Grus / A・B', variant: 'Grus A・B', price: 2000, img: 'acrylic-block.png' },
    { id: 'magnetic-sticker', page: 1, name: 'Magnetic Sticker', note: 'Lapwing', variant: 'Lapwing', price: 800, img: 'magnetic-sticker.png' },
    { id: 'cut-sticker-r', page: 1, name: 'cut sticker', note: 'A・B', variant: 'A・B', price: 300, img: 'cut-sticker-r.png' },
    { id: 'cloth-pouch', page: 1, name: 'Microfiber Cloth & Pouch Set', note: 'Cygnet or Mir / A・B', variant: 'A・B', price: 1500, img: 'cloth-pouch.png' },
    { id: 'coaster', page: 1, name: 'Coaster', note: 'Cygnet or Mir / A・B', variant: 'A・B', price: 200, img: 'coaster.png' },
    { id: 'kiss-cut-r', page: 1, name: 'kiss-cut sticker', note: 'A〜E', variant: 'A〜E', price: 300, img: 'kiss-cut-r.png', wide: true },
    { id: 'acrylic-stand-all', page: 1, name: 'Acrylic Stand', note: 'All Characters', variant: 'All Characters', price: 1000, img: 'acrylic-stand-all.png', span3: true },
    { id: 'acrylic-stand-abc', page: 1, name: 'Acrylic Stand', note: 'A・B・C', variant: 'A・B・C', price: 700, img: 'acrylic-stand-abc.png', span3: true },
    { id: 'acrylic-keychain', page: 1, name: 'Acrylic Keychain', note: 'A〜F', variant: 'A〜F', price: 500, img: 'acrylic-keychain.png', span3: true },
    { id: 'acrylic-keychains-connecting', page: 1, name: 'Acrylic Keychains', note: 'Connecting', variant: 'Connecting', price: 500, img: 'acrylic-keychains-connecting.png', span3: true }
  ];

  var PRODUCT_MAP = {};
  var PRODUCT_ORDER = {};
  PRODUCTS.forEach(function (p, i) { PRODUCT_MAP[p.id] = p; PRODUCT_ORDER[p.id] = i; });

  var CONFIG = window.KUJI_CONFIG || {};
  var API_BASE = String(CONFIG.base || '').replace(/\/+$/, '');
  var API_KEY = String(CONFIG.key || '');
  var HAS_API = /^https?:\/\//.test(API_BASE) && !!API_KEY;
  var STORAGE_KEY = 'kuji-register-v1';

  var runtime = {
    operator: null,
    page: 0,
    syncing: false,
    syncAgain: false,
    serverOk: null,
    checkoutOpen: false,
    cancelOpen: false,
    receiptSale: null,
    confirmLock: false,
    suppressClickUntil: 0,
    confirmAction: null,
    toastTimer: null
  };

  function $(id) { return document.getElementById(id); }
  var el = {};

  function defaultState() {
    return {
      cart: {},
      page: 0,
      sales: [],
      outboxCreates: [],
      outboxCancels: [],
      lastOperator: null
    };
  }

  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return base;
      base.page = d.page === 1 ? 1 : 0;
      base.lastOperator = OPERATORS.indexOf(d.lastOperator) >= 0 ? d.lastOperator : null;
      base.sales = Array.isArray(d.sales) ? d.sales.filter(isSaleLike) : [];
      base.outboxCreates = Array.isArray(d.outboxCreates) ? d.outboxCreates.filter(isSaleLike) : [];
      base.outboxCancels = Array.isArray(d.outboxCancels) ? d.outboxCancels.filter(function (c) { return c && typeof c.id === 'string'; }) : [];
      if (d.cart && typeof d.cart === 'object') {
        Object.keys(d.cart).forEach(function (pid) {
          var q = parseInt(d.cart[pid], 10);
          if (PRODUCT_MAP[pid] && q > 0) base.cart[pid] = Math.min(q, 999);
        });
      }
    } catch (e) { /* 壊れた保存値は無視して空から始める */ }
    return base;
  }

  function isSaleLike(s) {
    return !!(s && typeof s === 'object' && typeof s.id === 'string' && Array.isArray(s.items) && typeof s.total === 'number' && typeof s.ts === 'string');
  }

  var state = loadState();
  runtime.page = state.page;

  function saveState() {
    state.page = runtime.page;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 容量不足などは致命的ではない */ }
  }

  // ---------- formatting ----------
  function fmtYen(n) { return '¥' + Number(n || 0).toLocaleString('ja-JP'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function asDate(ts) {
    var d = new Date(ts);
    return isNaN(d.getTime()) ? null : d;
  }
  function fmtShort(ts) {
    var d = asDate(ts);
    if (!d) return String(ts || '');
    return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function fmtDateTime(ts) {
    var d = asDate(ts);
    if (!d) return String(ts || '');
    return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function newSaleId() {
    var d = new Date();
    var stamp = '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    var id = 'K-' + stamp + '-' + rnd;
    while (state.sales.some(function (s) { return s.id === id; })) {
      rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
      id = 'K-' + stamp + '-' + rnd;
    }
    return id;
  }
  function productDisplayName(p) {
    return p.name + (p.variant ? '（' + p.variant + '）' : '');
  }

  // ---------- DOM build ----------
  function cacheElements() {
    ['mainScreen', 'operatorChip', 'operatorName', 'syncPill', 'syncText', 'cancelBtn', 'checkoutBtn', 'checkoutCount',
      'pager', 'pagerTrack', 'page0', 'page1', 'sumCount', 'sumTotal', 'clearCartBtn',
      'operatorScreen', 'operatorBackBtn', 'operatorTitle', 'operatorGrid', 'opSync',
      'checkoutSheet', 'checkoutTitle', 'checkoutSub', 'checkoutClose', 'cartView', 'cartItems', 'receiptView',
      'receiptMeta', 'receiptItems', 'receiptTotal', 'changeList', 'receiptSyncNote', 'cartFoot', 'cartTotal',
      'confirmBtn', 'receiptFoot', 'nextSaleBtn',
      'cancelSheet', 'cancelSub', 'cancelClose', 'refreshBtn', 'cancelSyncText', 'sheetLink', 'xlsxLink', 'cancelList',
      'confirmBackdrop', 'confirmTitle', 'confirmDesc', 'confirmNo', 'confirmYes', 'toast'
    ].forEach(function (id) { el[id] = $(id); });
  }

  function buildPages() {
    PRODUCTS.forEach(function (p) {
      var tile = document.createElement('div');
      tile.className = 'tile' + (p.span3 ? ' span-3' : '') + (p.wide ? ' wide' : '');
      tile.dataset.pid = p.id;
      tile.tabIndex = 0;
      tile.setAttribute('role', 'button');
      tile.setAttribute('aria-label', p.name + (p.variant ? ' ' + p.variant : '') + ' ' + p.price + '円。タップして選択');

      var imgWrap = document.createElement('span');
      imgWrap.className = 'tile-img';
      var img = document.createElement('img');
      img.src = './assets/items/' + p.img;
      img.alt = '';
      img.draggable = false;
      img.loading = 'eager';
      img.decoding = 'async';
      imgWrap.appendChild(img);

      var info = document.createElement('span');
      info.className = 'tile-info';
      var name = document.createElement('span');
      name.className = 'tile-name';
      name.textContent = p.name;
      var note = document.createElement('span');
      note.className = 'tile-note';
      note.textContent = p.note || ' ';
      var price = document.createElement('span');
      price.className = 'tile-price';
      price.textContent = fmtYen(p.price);
      info.appendChild(name);
      info.appendChild(note);
      info.appendChild(price);

      var stepper = document.createElement('span');
      stepper.className = 'stepper';
      stepper.hidden = true;
      var dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'step-btn';
      dec.dataset.act = 'dec';
      dec.setAttribute('aria-label', p.name + ' を1つ減らす');
      dec.textContent = '−';
      var qty = document.createElement('span');
      qty.className = 'step-qty';
      qty.textContent = '1';
      var inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'step-btn';
      inc.dataset.act = 'inc';
      inc.setAttribute('aria-label', p.name + ' を1つ増やす');
      inc.textContent = '＋';
      stepper.appendChild(dec);
      stepper.appendChild(qty);
      stepper.appendChild(inc);

      tile.appendChild(imgWrap);
      tile.appendChild(info);
      tile.appendChild(stepper);

      (p.page === 0 ? el.page0 : el.page1).appendChild(tile);
    });
  }

  // ---------- selection & cart ----------
  function cartEntries() {
    var entries = [];
    Object.keys(state.cart).forEach(function (pid) {
      var q = state.cart[pid];
      if (PRODUCT_MAP[pid] && q > 0) entries.push({ p: PRODUCT_MAP[pid], qty: q });
    });
    entries.sort(function (a, b) { return PRODUCT_ORDER[a.p.id] - PRODUCT_ORDER[b.p.id]; });
    return entries;
  }
  function cartSummary() {
    var entries = cartEntries();
    var count = 0, total = 0;
    entries.forEach(function (e) { count += e.qty; total += e.qty * e.p.price; });
    return { entries: entries, count: count, total: total };
  }
  function activeSalesTotal() {
    var total = 0;
    state.sales.forEach(function (s) { total += Number(s.total) || 0; });
    return total;
  }

  function updateTile(tile, qty) {
    var selected = qty > 0;
    tile.classList.toggle('selected', selected);
    tile.setAttribute('aria-pressed', selected ? 'true' : 'false');
    var stepper = tile.querySelector('.stepper');
    if (stepper) {
      stepper.hidden = !selected;
      var q = stepper.querySelector('.step-qty');
      if (q) q.textContent = String(qty);
    }
  }

  function renderSelectionUI() {
    document.querySelectorAll('.tile').forEach(function (tile) {
      updateTile(tile, state.cart[tile.dataset.pid] || 0);
    });
    var sum = cartSummary();
    el.sumCount.textContent = sum.count + '点';
    el.sumTotal.textContent = fmtYen(sum.total);
    el.clearCartBtn.disabled = sum.count === 0;
    el.checkoutBtn.disabled = sum.count === 0;
    if (sum.count > 0) {
      el.checkoutCount.hidden = false;
      el.checkoutCount.textContent = String(sum.count);
    } else {
      el.checkoutCount.hidden = true;
    }
  }

  function pulseTile(pid) {
    var tile = document.querySelector('.tile[data-pid="' + pid + '"]');
    if (!tile) return;
    var stepper = tile.querySelector('.stepper');
    if (!stepper) return;
    stepper.classList.remove('pulse');
    void stepper.offsetWidth;
    stepper.classList.add('pulse');
  }

  function selectTile(pid) {
    var p = PRODUCT_MAP[pid];
    if (!p) return;
    var cur = state.cart[pid] || 0;
    if (cur === 0) {
      state.cart[pid] = 1;
      saveState();
      renderSelectionUI();
      var tileNow = document.querySelector('.tile[data-pid="' + pid + '"]');
      if (tileNow) {
        setTimeout(function () {
          try { tileNow.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
        }, 70);
      }
    } else {
      pulseTile(pid);
    }
  }

  function changeQty(pid, delta) {
    if (!PRODUCT_MAP[pid]) return;
    var next = (state.cart[pid] || 0) + delta;
    if (next <= 0) delete state.cart[pid];
    else state.cart[pid] = Math.min(next, 999);
    saveState();
    renderSelectionUI();
    if (runtime.checkoutOpen && !el.cartView.hidden) renderCartView();
  }

  function clearCart() {
    if (cartSummary().count === 0) return;
    state.cart = {};
    saveState();
    renderSelectionUI();
  }

  // ---------- pager ----------
  function setPage(p, opts) {
    var n = p === 1 ? 1 : 0;
    runtime.page = n;
    state.page = n;
    saveState();
    var noAnim = opts && opts.animate === false;
    if (noAnim) el.pagerTrack.style.transition = 'none';
    el.pagerTrack.style.transform = 'translate3d(' + (-50 * n) + '%,0,0)';
    document.querySelectorAll('.page-tab').forEach(function (tab) {
      var on = Number(tab.dataset.page) === n;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (noAnim) {
      requestAnimationFrame(function () { el.pagerTrack.style.transition = ''; });
    }
  }

  var pagerTouch = null;
  function bindPagerSwipe() {
    el.pager.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { pagerTouch = null; return; }
      if (e.target && e.target.closest && e.target.closest('.stepper')) { pagerTouch = null; return; }
      var t = e.touches[0];
      pagerTouch = { x: t.clientX, y: t.clientY, t: Date.now(), axis: null };
    }, { passive: true });

    el.pager.addEventListener('touchmove', function (e) {
      if (!pagerTouch || e.touches.length !== 1) return;
      var t = e.touches[0];
      var dx = t.clientX - pagerTouch.x;
      var dy = t.clientY - pagerTouch.y;
      if (!pagerTouch.axis && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        pagerTouch.axis = 'x';
      }
    }, { passive: true });

    el.pager.addEventListener('touchend', function (e) {
      if (!pagerTouch) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - pagerTouch.x;
      var dy = t.clientY - pagerTouch.y;
      var dt = Date.now() - pagerTouch.t;
      var axis = pagerTouch.axis;
      pagerTouch = null;
      if (axis === 'x' && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2 && dt < 900) {
        runtime.suppressClickUntil = Date.now() + 320;
        var next = runtime.page + (dx < 0 ? 1 : -1);
        if (next >= 0 && next <= 1) {
          setPage(next);
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        }
      }
    }, { passive: true });

    el.pager.addEventListener('touchcancel', function () { pagerTouch = null; }, { passive: true });
  }

  // ---------- checkout ----------
  function openCheckout() {
    var sum = cartSummary();
    if (sum.count === 0) return;
    runtime.checkoutOpen = true;
    el.checkoutSheet.hidden = false;
    el.checkoutTitle.textContent = 'お会計';
    el.checkoutSub.textContent = '記入者: ' + (runtime.operator || '未選択');
    el.cartView.hidden = false;
    el.receiptView.hidden = true;
    el.cartFoot.hidden = false;
    el.receiptFoot.hidden = true;
    renderCartView();
  }

  function closeCheckout() {
    runtime.checkoutOpen = false;
    runtime.receiptSale = null;
    runtime.confirmLock = false;
    el.checkoutSheet.hidden = true;
  }

  function renderCartView() {
    var sum = cartSummary();
    el.cartItems.replaceChildren();
    if (sum.entries.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = '商品が選択されていません';
      el.cartItems.appendChild(empty);
    } else {
      sum.entries.forEach(function (entry) {
        var p = entry.p;
        var row = document.createElement('div');
        row.className = 'cart-row';
        row.dataset.pid = p.id;

        var thumb = document.createElement('div');
        thumb.className = 'cart-thumb';
        var img = document.createElement('img');
        img.src = './assets/items/' + p.img;
        img.alt = '';
        thumb.appendChild(img);

        var info = document.createElement('div');
        info.className = 'cart-info';
        var name = document.createElement('div');
        name.className = 'cart-name';
        name.textContent = p.name;
        info.appendChild(name);
        var variant = document.createElement('div');
        variant.className = 'cart-variant';
        variant.textContent = p.variant || p.note || '';
        if (variant.textContent) info.appendChild(variant);
        var unit = document.createElement('div');
        unit.className = 'cart-unit';
        unit.textContent = '単価 ' + fmtYen(p.price);
        info.appendChild(unit);

        var right = document.createElement('div');
        right.className = 'cart-right';
        var qc = document.createElement('div');
        qc.className = 'qty-control';
        var dec = document.createElement('button');
        dec.type = 'button'; dec.className = 'qty-btn'; dec.dataset.act = 'dec';
        dec.setAttribute('aria-label', p.name + ' を1つ減らす'); dec.textContent = '−';
        var val = document.createElement('span');
        val.className = 'qty-val'; val.textContent = String(entry.qty);
        var inc = document.createElement('button');
        inc.type = 'button'; inc.className = 'qty-btn'; inc.dataset.act = 'inc';
        inc.setAttribute('aria-label', p.name + ' を1つ増やす'); inc.textContent = '＋';
        qc.appendChild(dec); qc.appendChild(val); qc.appendChild(inc);
        var sub = document.createElement('div');
        sub.className = 'cart-subtotal';
        sub.textContent = fmtYen(p.price * entry.qty);
        right.appendChild(qc); right.appendChild(sub);

        row.appendChild(thumb); row.appendChild(info); row.appendChild(right);
        el.cartItems.appendChild(row);
      });
    }
    el.cartTotal.textContent = fmtYen(sum.total);
    el.confirmBtn.disabled = sum.entries.length === 0;
  }

  // お預かり金額の候補（数個）
  function changeOptions(total) {
    var res = [];
    var seen = {};
    function add(pay) {
      if (pay < total || seen[pay]) return;
      seen[pay] = true;
      res.push({ pay: pay, change: pay - total, exact: pay === total });
    }
    if (total % 1000 === 0) add(total);
    add(Math.ceil(total / 1000) * 1000);
    add((Math.floor(total / 5000) + 1) * 5000);
    add((Math.floor(total / 10000) + 1) * 10000);
    res.sort(function (a, b) { return a.pay - b.pay; });
    return res.slice(0, 4);
  }

  function confirmSale() {
    if (runtime.confirmLock) return;
    var sum = cartSummary();
    if (sum.entries.length === 0) return;
    runtime.confirmLock = true;

    var sale = {
      id: newSaleId(),
      ts: new Date().toISOString(),
      operator: runtime.operator || 'unknown',
      items: sum.entries.map(function (e) {
        return { pid: e.p.id, name: e.p.name, variant: e.p.variant || '', price: e.p.price, qty: e.qty };
      }),
      total: sum.total,
      count: sum.count
    };

    state.cart = {};
    state.sales = [sale].concat(state.sales.filter(function (s) { return s.id !== sale.id; }));
    state.outboxCreates.push(sale);
    saveState();
    renderSelectionUI();
    runtime.confirmLock = false;
    showReceipt(sale);
    syncAll();
  }

  function showReceipt(sale) {
    runtime.receiptSale = sale;
    el.cartView.hidden = true;
    el.receiptView.hidden = false;
    el.cartFoot.hidden = true;
    el.receiptFoot.hidden = false;
    el.checkoutTitle.textContent = '会計確定';
    el.checkoutSub.textContent = '記入者: ' + sale.operator;

    el.receiptMeta.textContent = fmtDateTime(sale.ts) + ' ・ ' + sale.count + '点 ・ ' + sale.id;
    el.receiptItems.replaceChildren();
    sale.items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'receipt-item';
      var nm = document.createElement('span');
      nm.className = 'ri-name';
      nm.textContent = it.name;
      if (it.variant) {
        var v = document.createElement('span');
        v.className = 'ri-variant';
        v.textContent = it.variant;
        nm.appendChild(v);
      }
      var q = document.createElement('span');
      q.className = 'ri-qty';
      q.textContent = '×' + it.qty + '（' + fmtYen(it.price) + '）';
      var s = document.createElement('span');
      s.className = 'ri-sub';
      s.textContent = fmtYen(it.price * it.qty);
      row.appendChild(nm); row.appendChild(q); row.appendChild(s);
      el.receiptItems.appendChild(row);
    });
    el.receiptTotal.textContent = fmtYen(sale.total);

    el.changeList.replaceChildren();
    changeOptions(sale.total).forEach(function (opt) {
      var row = document.createElement('div');
      row.className = 'change-row' + (opt.exact ? ' exact' : '');
      var pay = document.createElement('div');
      pay.className = 'change-pay';
      pay.textContent = fmtYen(opt.pay);
      var small = document.createElement('small');
      small.textContent = opt.exact ? 'ちょうど' : 'お預かり';
      pay.appendChild(small);
      var arrow = document.createElement('div');
      arrow.className = 'change-arrow';
      arrow.textContent = '→';
      var chg = document.createElement('div');
      chg.className = 'change-amount';
      chg.textContent = opt.exact ? 'お釣りなし' : 'お釣り ' + fmtYen(opt.change);
      row.appendChild(pay); row.appendChild(arrow); row.appendChild(chg);
      el.changeList.appendChild(row);
    });

    updateReceiptSyncNote();
  }

  function updateReceiptSyncNote() {
    var note = el.receiptSyncNote;
    if (!note) return;
    var sale = runtime.receiptSale;
    if (!sale) { note.textContent = ''; note.classList.remove('warn'); return; }
    var pending = state.outboxCreates.some(function (s) { return s.id === sale.id; });
    note.classList.remove('warn');
    if (!HAS_API) {
      note.textContent = '※ この端末だけに保存されています。';
      note.classList.add('warn');
    } else if (runtime.syncing && pending) {
      note.textContent = 'スプレッドシートへ送信中…';
    } else if (pending || state.outboxCancels.some(function (c) { return c.id === sale.id; })) {
      note.textContent = '※ 通信待ちのため端末に保存しています。オンラインになると自動でスプレッドシートへ送信されます。';
      note.classList.add('warn');
    } else if (runtime.serverOk === false) {
      note.textContent = '※ サーバーに接続できないため端末に保存しています。あとで自動送信されます。';
      note.classList.add('warn');
    } else {
      note.textContent = 'スプレッドシートに保存しました。';
    }
  }

  // ---------- cancel mode ----------
  function openCancel() {
    runtime.cancelOpen = true;
    el.cancelSheet.hidden = false;
    renderCancelList();
    updateSyncUI();
    syncAll();
  }
  function closeCancel() {
    runtime.cancelOpen = false;
    el.cancelSheet.hidden = true;
  }

  function renderCancelList() {
    var total = activeSalesTotal();
    el.cancelSub.textContent = state.sales.length + '件 ・ 合計 ' + fmtYen(total);
    var sorted = state.sales.slice().sort(function (a, b) {
      return String(b.ts).localeCompare(String(a.ts));
    });
    el.cancelList.replaceChildren();
    if (sorted.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = '確定した会計はまだありません';
      el.cancelList.appendChild(empty);
      return;
    }
    sorted.forEach(function (sale) {
      var card = document.createElement('div');
      card.className = 'sale-card';
      card.dataset.id = sale.id;

      var main = document.createElement('div');
      main.className = 'sale-main';
      var top = document.createElement('div');
      top.className = 'sale-top';
      var time = document.createElement('span');
      time.className = 'sale-time';
      time.textContent = fmtShort(sale.ts);
      var op = document.createElement('span');
      op.className = 'sale-op';
      op.textContent = sale.operator || 'unknown';
      var totalEl = document.createElement('span');
      totalEl.className = 'sale-total';
      totalEl.textContent = fmtYen(sale.total);
      top.appendChild(time); top.appendChild(op); top.appendChild(totalEl);

      var items = document.createElement('p');
      items.className = 'sale-items';
      items.textContent = (sale.items || []).map(function (it) {
        return it.name + (it.variant ? '（' + it.variant + '）' : '') + ' ×' + it.qty;
      }).join(' ／ ') + ' ・ ' + sale.count + '点';

      var id = document.createElement('p');
      id.className = 'sale-id';
      id.textContent = sale.id;

      main.appendChild(top); main.appendChild(items); main.appendChild(id);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'delete-btn';
      del.setAttribute('aria-label', 'この会計を取り消す');
      del.textContent = '✕';
      del.addEventListener('click', function () { askCancelSale(sale); });

      card.appendChild(main);
      card.appendChild(del);
      el.cancelList.appendChild(card);
    });
  }

  function askCancelSale(sale) {
    openConfirm({
      title: '本当に消しますか？',
      desc: (sale.operator || 'unknown') + ' ・ ' + fmtDateTime(sale.ts) + '\n' + sale.count + '点 / ' + fmtYen(sale.total) +
        '\n取り消した会計は「取り消し」シートに保存されます。',
      yesLabel: 'はい',
      noLabel: 'いいえ',
      onYes: function () { cancelSale(sale.id); }
    });
  }

  function cancelSale(id) {
    var idx = -1;
    for (var i = 0; i < state.sales.length; i++) {
      if (state.sales[i].id === id) { idx = i; break; }
    }
    if (idx < 0) return;
    state.sales.splice(idx, 1);
    state.outboxCreates = state.outboxCreates.filter(function (s) { return s.id !== id; });
    if (!state.outboxCancels.some(function (c) { return c.id === id; })) {
      state.outboxCancels.push({
        id: id,
        cancelBy: runtime.operator || 'unknown',
        cancelAt: new Date().toISOString()
      });
    }
    saveState();
    renderCancelList();
    updateSyncUI();
    toast('取り消しました');
    syncAll();
  }

  // ---------- confirm dialog ----------
  function openConfirm(opts) {
    runtime.confirmAction = opts.onYes || null;
    el.confirmTitle.textContent = opts.title || '確認';
    el.confirmDesc.textContent = opts.desc || '';
    el.confirmYes.textContent = opts.yesLabel || 'はい';
    el.confirmNo.textContent = opts.noLabel || 'いいえ';
    el.confirmBackdrop.hidden = false;
  }
  function closeConfirm() {
    runtime.confirmAction = null;
    el.confirmBackdrop.hidden = true;
  }
  function acceptConfirm() {
    var fn = runtime.confirmAction;
    closeConfirm();
    if (typeof fn === 'function') fn();
  }

  // ---------- operator ----------
  function renderOperatorGrid() {
    var last = state.lastOperator && OPERATORS.indexOf(state.lastOperator) >= 0 ? state.lastOperator : null;
    el.operatorGrid.replaceChildren();
    OPERATORS.forEach(function (name) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'op-btn' + (name === last ? ' last' : '');
      b.dataset.operator = name;
      var txt = document.createElement('span');
      txt.textContent = name;
      b.appendChild(txt);
      if (name === last) {
        var tag = document.createElement('span');
        tag.className = 'last-tag';
        tag.textContent = '前回';
        b.appendChild(tag);
      }
      b.addEventListener('click', function () { chooseOperator(name); });
      el.operatorGrid.appendChild(b);
    });
  }

  function openOperatorScreen(switching) {
    el.operatorTitle.textContent = switching ? '記入者を変更' : '記入者を選択';
    el.operatorBackBtn.hidden = !switching;
    var desc = el.operatorScreen.querySelector('.op-desc');
    if (desc) desc.textContent = switching ? 'タップするとこの端末の記入者が切り替わります' : '会計を担当する名前をタップしてください';
    renderOperatorGrid();
    el.operatorScreen.hidden = false;
    updateSyncUI();
  }

  function chooseOperator(name) {
    if (OPERATORS.indexOf(name) < 0) return;
    var switching = !!runtime.operator;
    runtime.operator = name;
    state.lastOperator = name;
    el.operatorScreen.hidden = true;
    el.operatorName.textContent = name;
    saveState();
    updateSyncUI();
    syncAll();
    if (switching) toast('記入者を「' + name + '」に変更しました');
  }

  // ---------- api / sync ----------
  function pendingCount() {
    return state.outboxCreates.length + state.outboxCancels.length;
  }

  function api(path, opts) {
    opts = opts || {};
    var method = opts.method || 'GET';
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 9000);
    var headers = { 'X-Kuji-Key': API_KEY };
    var init = { method: method, headers: headers, cache: 'no-store', signal: ctrl.signal };
    if (opts.body && method !== 'GET') {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(opts.body);
    }
    return fetch(API_BASE + path, init).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    }, function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  function mergeServerSales(serverSales) {
    var cancelIds = {};
    state.outboxCancels.forEach(function (c) { cancelIds[c.id] = true; });
    var map = {};
    var order = [];
    (serverSales || []).forEach(function (s) {
      if (isSaleLike(s) && !cancelIds[s.id] && !map[s.id]) { map[s.id] = s; order.push(s.id); }
    });
    state.outboxCreates.forEach(function (s) {
      if (!cancelIds[s.id] && !map[s.id]) { map[s.id] = s; order.push(s.id); }
    });
    state.sales = order.map(function (id) { return map[id]; }).sort(function (a, b) {
      return String(b.ts).localeCompare(String(a.ts));
    });
  }

  function syncAll() {
    if (!HAS_API) { updateSyncUI(); return; }
    if (runtime.syncing) { runtime.syncAgain = true; return; }
    runtime.syncing = true;
    runtime.syncAgain = false;
    updateSyncUI();
    var failed = false;

    function finish() {
      runtime.syncing = false;
      updateSyncUI();
      if (runtime.cancelOpen) renderCancelList();
      if (runtime.syncAgain) {
        runtime.syncAgain = false;
        setTimeout(syncAll, 60);
      }
    }

    var creates = state.outboxCreates.slice();
    var chain = Promise.resolve();
    creates.forEach(function (item) {
      chain = chain.then(function () {
        if (failed) return;
        if (!state.outboxCreates.some(function (x) { return x.id === item.id; })) return;
        return api('/api/create', { method: 'POST', body: item }).then(function () {
          runtime.serverOk = true;
          state.outboxCreates = state.outboxCreates.filter(function (x) { return x.id !== item.id; });
          saveState();
        }).catch(function () {
          failed = true;
          runtime.serverOk = false;
        });
      });
    });

    chain = chain.then(function () {
      if (failed) return;
      var cancels = state.outboxCancels.slice();
      var cchain = Promise.resolve();
      cancels.forEach(function (c) {
        cchain = cchain.then(function () {
          if (failed) return;
          if (!state.outboxCancels.some(function (x) { return x.id === c.id; })) return;
          return api('/api/cancel', { method: 'POST', body: c }).then(function () {
            runtime.serverOk = true;
            state.outboxCancels = state.outboxCancels.filter(function (x) { return x.id !== c.id; });
            saveState();
          }).catch(function () {
            failed = true;
            runtime.serverOk = false;
          });
        });
      });
      return cchain;
    });

    chain = chain.then(function () {
      if (failed) return;
      return api('/api/state').then(function (data) {
        runtime.serverOk = true;
        mergeServerSales(data && data.sales ? data.sales : []);
        if (data && data.sheetUrl) applySheetUrl(data.sheetUrl);
        saveState();
      }).catch(function () {
        failed = true;
        runtime.serverOk = false;
      });
    });

    chain.then(finish, function () {
      failed = true;
      runtime.serverOk = false;
      finish();
    });
  }

  function updateSyncUI() {
    var pending = pendingCount();
    var st = 'ok', text = '同期済み';
    if (!HAS_API) {
      st = 'local'; text = '端末のみ';
    } else if (!navigator.onLine) {
      st = 'offline'; text = pending ? 'オフライン・未同期' + pending : 'オフライン';
    } else if (runtime.syncing) {
      st = 'sync'; text = '同期中…';
    } else if (runtime.serverOk === false) {
      st = 'warn'; text = pending ? '未同期 ' + pending + '件' : 'サーバー未接続';
    } else if (pending > 0) {
      st = 'warn'; text = '未同期 ' + pending + '件';
    } else if (runtime.serverOk === null) {
      st = 'sync'; text = '接続中…';
    }
    if (!el.cancelSheet.hidden) renderCancelList();

    el.syncPill.dataset.state = st;
    el.syncText.textContent = text;

    if (el.opSync) {
      if (!HAS_API) el.opSync.textContent = '端末のみ（スプレッドシート未設定）';
      else if (st === 'ok') el.opSync.textContent = 'スプレッドシートと同期済み';
      else el.opSync.textContent = text;
    }
    if (el.cancelSyncText) {
      el.cancelSyncText.textContent = text;
      el.cancelSyncText.classList.toggle('warn', st === 'warn' || st === 'offline' || st === 'local');
    }
    updateReceiptSyncNote();
  }

  function applySheetUrl(url) {
    if (!HAS_API || !url) return;
    if (!/^https:\/\/docs\.google\.com\/spreadsheets\//.test(url)) return;
    runtime.sheetUrl = url;
    el.sheetLink.href = url;
    el.sheetLink.textContent = 'Googleスプレッドシート';
    el.sheetLink.hidden = false;
  }

  function applyConfigLinks() {
    if (HAS_API) {
      el.sheetLink.hidden = false;
      el.xlsxLink.hidden = false;
      el.sheetLink.href = API_BASE + '/sheet?key=' + encodeURIComponent(API_KEY);
      el.xlsxLink.href = API_BASE + '/sheet.xlsx?key=' + encodeURIComponent(API_KEY);
      if (runtime.sheetUrl) applySheetUrl(runtime.sheetUrl);
    } else {
      el.sheetLink.hidden = true;
      el.xlsxLink.hidden = true;
    }
  }

  // ---------- toast ----------
  function toast(msg) {
    if (!msg) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    if (runtime.toastTimer) clearTimeout(runtime.toastTimer);
    runtime.toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2600);
  }

  // ---------- events ----------
  function bindEvents() {
    el.operatorChip.addEventListener('click', function () { openOperatorScreen(!!runtime.operator); });
    el.operatorBackBtn.addEventListener('click', function () {
      if (runtime.operator) el.operatorScreen.hidden = true;
    });

    document.querySelectorAll('.page-tab').forEach(function (tab) {
      tab.addEventListener('click', function () { setPage(Number(tab.dataset.page)); });
    });

    // 商品タイルとステッパー
    el.pager.addEventListener('click', function (e) {
      if (Date.now() < runtime.suppressClickUntil) return;
      var step = e.target.closest ? e.target.closest('.step-btn') : null;
      if (step) {
        e.stopPropagation();
        var stile = step.closest('.tile');
        if (stile) changeQty(stile.dataset.pid, step.dataset.act === 'inc' ? 1 : -1);
        return;
      }
      var tile = e.target.closest ? e.target.closest('.tile') : null;
      if (tile) selectTile(tile.dataset.pid);
    });
    el.pager.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var tile = e.target.classList && e.target.classList.contains('tile') ? e.target : null;
      if (!tile) return;
      e.preventDefault();
      selectTile(tile.dataset.pid);
    });

    el.clearCartBtn.addEventListener('click', function () {
      var sum = cartSummary();
      if (sum.count === 0) return;
      openConfirm({
        title: '選択をクリアしますか？',
        desc: sum.count + '点 / ' + fmtYen(sum.total) + ' の選択を解除します。',
        yesLabel: 'クリア',
        noLabel: 'キャンセル',
        onYes: function () { clearCart(); toast('選択をクリアしました'); }
      });
    });

    el.checkoutBtn.addEventListener('click', openCheckout);
    el.checkoutClose.addEventListener('click', closeCheckout);
    el.nextSaleBtn.addEventListener('click', closeCheckout);

    el.cartItems.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.qty-btn') : null;
      if (!btn) return;
      var row = btn.closest('.cart-row');
      if (!row) return;
      changeQty(row.dataset.pid, btn.dataset.act === 'inc' ? 1 : -1);
    });
    el.confirmBtn.addEventListener('click', confirmSale);

    el.cancelBtn.addEventListener('click', openCancel);
    el.cancelClose.addEventListener('click', closeCancel);
    el.refreshBtn.addEventListener('click', function () {
      if (!HAS_API) { toast('スプレッドシート未設定'); return; }
      toast('更新しています…');
      syncAll();
    });

    el.confirmNo.addEventListener('click', closeConfirm);
    el.confirmYes.addEventListener('click', acceptConfirm);
    el.confirmBackdrop.addEventListener('click', function (e) {
      if (e.target === el.confirmBackdrop) closeConfirm();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!el.confirmBackdrop.hidden) { closeConfirm(); return; }
        if (!el.checkoutSheet.hidden) { closeCheckout(); return; }
        if (!el.cancelSheet.hidden) { closeCancel(); return; }
        if (!el.operatorScreen.hidden && runtime.operator) { el.operatorScreen.hidden = true; }
      }
    });

    window.addEventListener('online', function () { updateSyncUI(); syncAll(); });
    window.addEventListener('offline', function () { updateSyncUI(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        updateSyncUI();
        if (HAS_API) syncAll();
      }
    });

    setInterval(function () {
      if (document.visibilityState === 'visible' && HAS_API && (pendingCount() > 0 || runtime.cancelOpen)) {
        syncAll();
      }
    }, 15000);
  }

  function init() {
    cacheElements();
    buildPages();
    bindEvents();
    bindPagerSwipe();
    applyConfigLinks();
    renderSelectionUI();
    setPage(runtime.page, { animate: false });
    el.operatorName.textContent = '未選択';
    openOperatorScreen(false);
    updateSyncUI();
    syncAll();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
