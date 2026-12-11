/* ============================================================
   وكالة الجزيرة — السلة والطلب على واتساب
   الإعدادات (رقم الواتساب وغيره) في js/config.js
   ============================================================ */
(function () {
  'use strict';

  var SHOP = window.SHOP || { whatsapp: '201067815873', name: 'وكالة الجزيرة', currency: 'ج', deliveryFree: true, minOrder: 0, storageKey: 'aljazeera_cart_v1' };

  var TYPE_LABEL = { delivery: 'توصيل للعنوان', pickup: 'استلام من الفرع' };
  var PAY_LABEL = { cash: 'كاش عند الاستلام', instapay: 'انستاباي', voda: 'فودافون كاش' };

  var doc = document;

  /* ---------- أدوات ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function priceOf(el) { return parseFloat(txt(el).replace(/[^\d.]/g, '')) || 0; }
  function stripSmall(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('small'), function (s) {
      s.parentNode.removeChild(s);
    });
    return c;
  }

  /* =========================================================
     ١) نص رسالة الواتساب
     ========================================================= */
  function buildOrderMessage(o) {
    var L = [];
    L.push('طلب جديد من موقع ' + SHOP.name);
    L.push('');
    o.items.forEach(function (it, i) {
      L.push((i + 1) + ') ' + it.name + (it.opt ? ' — ' + it.opt : '') +
        ' × ' + it.qty + ' = ' + money(it.price * it.qty) + ' ' + SHOP.currency);
    });
    L.push('');
    L.push('الإجمالي: ' + money(o.total) + ' ' + SHOP.currency);
    L.push('التوصيل: ' + (SHOP.deliveryFree ? 'مجاني' : money(o.delivery) + ' ' + SHOP.currency));
    L.push('');
    L.push('الاسم: ' + o.name);
    L.push('التليفون: ' + o.phone);
    L.push('نوع الطلب: ' + o.typeLabel);
    if (o.address) L.push('العنوان: ' + o.address);
    L.push('الدفع: ' + o.payLabel);
    if (o.notes) L.push('ملاحظات: ' + o.notes);
    return L.join('\n');
  }

  /* =========================================================
     ٢) قراءة الأصناف من الصفحة
     ========================================================= */
  var products = [];
  var byId = {};

  function register(host, name, sub, opts) {
    if (!name || !opts.length) return;
    var id = name + '|' + opts.map(function (o) { return o.label; }).join(',');
    var p = byId[id];
    if (!p) {
      p = { id: id, name: name, sub: sub, opts: opts, ctls: [] };
      byId[id] = p;
      products.push(p);
    }
    var ctl = doc.createElement('div');
    ctl.className = 'pctl';
    ctl.setAttribute('data-pid', id);
    host.appendChild(ctl);
    p.ctls.push(ctl);
  }

  function buildProducts() {
    /* أصناف المنيو */
    Array.prototype.forEach.call(doc.querySelectorAll('.mrow'), function (row) {
      var nameEl = row.querySelector('.mi-name');
      if (!nameEl) return;
      var opts = Array.prototype.map.call(row.querySelectorAll('.mi-prices > span'), function (sp) {
        return { label: txt(sp.querySelector('i')), price: priceOf(sp.querySelector('b')) };
      }).filter(function (o) { return o.price > 0; });
      register(row, txt(stripSmall(nameEl)), txt(nameEl.querySelector('small')), opts);
    });

    /* العروض والصواني */
    Array.prototype.forEach.call(doc.querySelectorAll('.offer'), function (card) {
      var h = card.querySelector('.offer-head h3');
      if (!h) return;
      var price = priceOf(card.querySelector('.price b'));
      if (!price) return;
      register(card, txt(stripSmall(h)), txt(h.querySelector('small')), [{ label: '', price: price }]);
    });
  }

  /* =========================================================
     ٣) السلة
     ========================================================= */
  var cart = [];

  function findLine(pid, opt) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].pid === pid && cart[i].opt === opt) return cart[i];
    }
    return null;
  }
  function qtyOf(pid) {
    return cart.reduce(function (a, l) { return l.pid === pid ? a + l.qty : a; }, 0);
  }
  function count() { return cart.reduce(function (a, l) { return a + l.qty; }, 0); }
  function total() { return cart.reduce(function (a, l) { return a + l.price * l.qty; }, 0); }

  function addLine(p, optLabel, qty) {
    var opt = null;
    p.opts.forEach(function (o) { if (o.label === optLabel) opt = o; });
    if (!opt) opt = p.opts[0];
    var line = findLine(p.id, opt.label);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({ pid: p.id, name: p.name, opt: opt.label, price: opt.price, qty: Math.min(99, qty) });
    commit();
  }

  function setQty(pid, opt, q) {
    var line = findLine(pid, opt);
    if (!line) return;
    if (q <= 0) cart = cart.filter(function (l) { return l !== line; });
    else line.qty = Math.min(99, q);
    commit();
  }

  function removeLine(pid, opt) {
    cart = cart.filter(function (l) { return !(l.pid === pid && l.opt === opt); });
    commit();
  }

  function save() {
    try { localStorage.setItem(SHOP.storageKey, JSON.stringify(cart)); } catch (e) {}
  }

  function restore() {
    var raw = null;
    try { raw = localStorage.getItem(SHOP.storageKey); } catch (e) { return; }
    if (!raw) return;
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { return; }
    if (!Array.isArray(arr)) return;
    arr.forEach(function (l) {
      if (!l) return;
      var p = byId[l.pid];
      if (!p) return;
      var opt = null;
      p.opts.forEach(function (o) { if (o.label === (l.opt || '')) opt = o; });
      if (!opt) return;
      var q = parseInt(l.qty, 10);
      if (!(q > 0)) return;
      var ex = findLine(p.id, opt.label);
      if (ex) ex.qty = Math.min(99, ex.qty + q);
      else cart.push({ pid: p.id, name: p.name, opt: opt.label, price: opt.price, qty: Math.min(99, q) });
    });
  }

  function commit() {
    save();
    renderCart();
    products.forEach(sync);
    updateCount();
  }

  /* =========================================================
     ٤) أزرار الإضافة والعدّاد في المنيو
     ========================================================= */
  function qtyOfLine(pid, opt) {
    var l = findLine(pid, opt);
    return l ? l.qty : 0;
  }

  function makeStepper(getQty, onDelta) {
    var wrap = doc.createElement('div');
    wrap.className = 'step';
    wrap.innerHTML = '<button type="button" class="st-minus" aria-label="تقليل الكمية">−</button>' +
      '<span class="st-q" aria-live="polite">' + getQty() + '</span>' +
      '<button type="button" class="st-plus" aria-label="زيادة الكمية">+</button>';
    wrap.querySelector('.st-minus').addEventListener('click', function () { onDelta(-1); });
    wrap.querySelector('.st-plus').addEventListener('click', function () { onDelta(1); });
    return wrap;
  }

  function sync(p) {
    p.ctls.forEach(function (ctl) {
      var q = qtyOf(p.id);
      ctl.innerHTML = '';
      if (p.opts.length > 1) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'add-btn';
        b.setAttribute('aria-label', 'أضف ' + p.name + ' للسلة');
        b.innerHTML = 'أضف' + (q ? ' <span class="inq">' + q + '</span>' : '');
        b.addEventListener('click', function () { openOptions(p); });
        ctl.appendChild(b);
      } else if (!q) {
        var b2 = doc.createElement('button');
        b2.type = 'button';
        b2.className = 'add-btn';
        b2.setAttribute('aria-label', 'أضف ' + p.name + ' للسلة');
        b2.textContent = 'أضف';
        b2.addEventListener('click', function () {
          addLine(p, p.opts[0].label, 1);
          toast('اتضاف للسلة: ' + p.name);
        });
        ctl.appendChild(b2);
      } else {
        ctl.appendChild(makeStepper(
          function () { return qtyOfLine(p.id, p.opts[0].label); },
          function (d) { setQty(p.id, p.opts[0].label, qtyOfLine(p.id, p.opts[0].label) + d); }
        ));
      }
    });
  }

  /* =========================================================
     ٥) مودال اختيار الحجم
     ========================================================= */
  var optDlg = null;
  var optState = { p: null, opt: '', qty: 1 };

  function openOptions(p) {
    if (!optDlg) return;
    optState.p = p;
    optState.opt = p.opts[0].label;
    optState.qty = 1;

    var box = optDlg.querySelector('.opt-body');
    box.innerHTML = '';

    p.opts.forEach(function (o, i) {
      var row = doc.createElement('label');
      row.className = 'opt-row';
      row.innerHTML = '<input type="radio" name="opt-pick" value="' + esc(o.label) + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="ol">' + (esc(o.label) || 'الحجم العادي') + '</span>' +
        '<span class="op">' + money(o.price) + ' ' + SHOP.currency + '</span>';
      row.querySelector('input').addEventListener('change', function () { optState.opt = o.label; });
      box.appendChild(row);
    });

    var qRow = doc.createElement('div');
    qRow.className = 'opt-qty';
    qRow.innerHTML = '<span>الكمية</span>';
    qRow.appendChild(makeStepper(
      function () { return optState.qty; },
      function (d) {
        optState.qty = Math.min(99, Math.max(1, optState.qty + d));
        var el = qRow.querySelector('.st-q');
        if (el) el.textContent = optState.qty;
      }
    ));
    box.appendChild(qRow);

    optDlg.querySelector('.opt-head h3').textContent = p.name;
    optDlg.querySelector('.opt-head p').textContent = p.sub || 'اختار الحجم والكمية';

    if (typeof optDlg.showModal === 'function') optDlg.showModal();
    else optDlg.setAttribute('open', '');
  }

  /* =========================================================
     ٦) رسم السلة
     ========================================================= */
  var drawer, drBody, drFoot, scrim, checkout, coForm, coPrev, coAfter;

  function stepperHTML(i, q) {
    return '<div class="step">' +
      '<button type="button" data-step="-1" data-i="' + i + '" aria-label="تقليل">−</button>' +
      '<span class="st-q">' + q + '</span>' +
      '<button type="button" data-step="1" data-i="' + i + '" aria-label="زيادة">+</button>' +
      '</div>';
  }

  function renderCart() {
    if (!drBody) return;
    var n = count();

    if (!cart.length) {
      drBody.innerHTML = '<div class="dr-empty"><b>السلة فاضية</b>' +
        'اختار من المنيو ودوس «أضف» جنب أي صنف، وهتلاقيه هنا.</div>';
    } else {
      drBody.innerHTML = cart.map(function (l, i) {
        return '<div class="dr-item">' +
          '<div>' +
          '<p class="dr-nm">' + esc(l.name) + '</p>' +
          (l.opt ? '<p class="dr-opt">' + esc(l.opt) + '</p>' : '') +
          '<p class="dr-pr"><b>' + money(l.price) + '</b> ' + SHOP.currency + ' للوحدة</p>' +
          '</div>' +
          '<div class="dr-line"><span class="dr-tot">' + money(l.price * l.qty) + ' ' + SHOP.currency + '</span></div>' +
          '<div class="dr-line" style="grid-column:1">' + stepperHTML(i, l.qty) + '</div>' +
          '<button type="button" class="dr-rm" data-rm="' + i + '">مسح الصنف</button>' +
          '</div>';
      }).join('');

      Array.prototype.forEach.call(drBody.querySelectorAll('[data-rm]'), function (b) {
        b.addEventListener('click', function () {
          var l = cart[parseInt(b.getAttribute('data-rm'), 10)];
          if (l) removeLine(l.pid, l.opt);
        });
      });
      Array.prototype.forEach.call(drBody.querySelectorAll('[data-step]'), function (b) {
        b.addEventListener('click', function () {
          var l = cart[parseInt(b.getAttribute('data-i'), 10)];
          if (l) setQty(l.pid, l.opt, l.qty + parseInt(b.getAttribute('data-step'), 10));
        });
      });
    }

    var sub = total();
    var min = SHOP.minOrder || 0;
    var minNote = (min && sub < min)
      ? '<p class="dr-min">الحد الأدنى للطلب ' + money(min) + ' ' + SHOP.currency +
        ' — ناقص ' + money(min - sub) + ' ' + SHOP.currency + '.</p>'
      : '';

    drFoot.innerHTML =
      '<div class="dr-row"><span>عدد الأصناف</span><b>' + n + '</b></div>' +
      '<div class="dr-row"><span>التوصيل</span><b>' + (SHOP.deliveryFree ? 'مجاني' : '—') + '</b></div>' +
      '<div class="dr-sum"><span>الإجمالي</span><b>' + money(sub) + ' ' + SHOP.currency + '</b></div>' +
      minNote +
      '<button type="button" class="dr-go" id="dr-go"' + (cart.length ? '' : ' disabled') + '>إتمام الطلب</button>' +
      (cart.length ? '<button type="button" class="dr-clear" id="dr-clear">تفريغ السلة</button>' : '');

    var go = doc.getElementById('dr-go');
    if (go) go.addEventListener('click', openCheckout);
    var clr = doc.getElementById('dr-clear');
    if (clr) clr.addEventListener('click', function () {
      cart = [];
      commit();
      toast('السلة اتفضّت');
    });

    updatePreview();
  }

  function updateCount() {
    var n = count();
    var c = doc.getElementById('cart-count');
    if (c) { c.textContent = n; c.classList.toggle('is-on', n > 0); }
    var bc = doc.getElementById('bar-count');
    if (bc) bc.textContent = n;
    var btn = doc.getElementById('cart-open');
    if (btn && n > 0) {
      btn.classList.remove('is-bump');
      void btn.offsetWidth;
      btn.classList.add('is-bump');
    }
  }

  /* =========================================================
     ٧) فتح وقفل
     ========================================================= */
  function lock(on) { doc.documentElement.classList.toggle('is-locked', !!on); }

  function openDrawer() {
    if (!drawer) return;
    if (toastEl) toastEl.classList.remove('is-on');
    renderCart();
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add('is-open'); });
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    lock(true);
    var x = drawer.querySelector('.dr-x');
    if (x) x.focus();
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-open');
    setTimeout(function () { scrim.hidden = true; }, 260);
    lock(false);
  }

  function openCheckout() {
    if (!cart.length) return;
    if (toastEl) toastEl.classList.remove('is-on');
    closeDrawer();
    renderCheckout();
    checkout.classList.add('is-open');
    checkout.setAttribute('aria-hidden', 'false');
    lock(true);
    setTimeout(function () {
      var f = doc.getElementById('co-name');
      if (f) f.focus();
    }, 300);
  }

  function closeCheckout() {
    checkout.classList.remove('is-open');
    checkout.setAttribute('aria-hidden', 'true');
    lock(false);
  }

  /* =========================================================
     ٨) إتمام الطلب
     ========================================================= */
  function renderCheckout() {
    var sum = doc.getElementById('co-sum');
    if (sum) {
      sum.innerHTML = '<span>' + count() + ' صنف — التوصيل ' +
        (SHOP.deliveryFree ? 'مجاني' : '—') + '</span>' +
        '<b>' + money(total()) + ' ' + SHOP.currency + '</b>';
    }
    updatePreview();
  }

  function orderType() {
    var r = doc.querySelector('input[name="otype"]:checked');
    return r ? r.value : 'delivery';
  }
  function payType() {
    var r = doc.querySelector('input[name="pay"]:checked');
    return r ? r.value : 'cash';
  }

  function collect() {
    var type = orderType();
    return {
      name: (doc.getElementById('co-name').value || '').trim(),
      phone: (doc.getElementById('co-phone').value || '').replace(/[^\d]/g, ''),
      address: type === 'delivery' ? (doc.getElementById('co-addr').value || '').trim() : '',
      notes: (doc.getElementById('co-notes').value || '').trim(),
      type: type,
      typeLabel: TYPE_LABEL[type],
      payLabel: PAY_LABEL[payType()],
      items: cart.slice(),
      total: total(),
      delivery: 0
    };
  }

  function updatePreview() {
    if (!coPrev) return;
    coPrev.textContent = buildOrderMessage(collect());
  }

  function mark(id, bad) {
    var f = doc.getElementById(id);
    if (f && f.closest) f.closest('.fld').classList.toggle('is-bad', !!bad);
  }

  function validate() {
    var o = collect();
    var bad = false;
    if (o.name.length < 3) { mark('co-name', true); bad = true; } else mark('co-name', false);
    if (!/^01[0125]\d{8}$/.test(o.phone)) { mark('co-phone', true); bad = true; } else mark('co-phone', false);
    if (o.type === 'delivery' && o.address.length < 8) { mark('co-addr', true); bad = true; } else mark('co-addr', false);
    return !bad;
  }

  function send() {
    if (!cart.length) { toast('السلة فاضية'); return; }
    if (!validate()) {
      var first = doc.querySelector('.fld.is-bad input, .fld.is-bad textarea');
      if (first) first.focus();
      toast('راجع البيانات الناقصة');
      return;
    }
    var msg = buildOrderMessage(collect());
    var url = 'https://wa.me/' + SHOP.whatsapp + '?text=' + encodeURIComponent(msg);

    var a = doc.getElementById('co-link');
    if (a) a.href = url;
    if (coAfter) {
      coAfter.classList.add('is-on');
      coAfter.scrollIntoView({ block: 'nearest' });
    }
    window.__lastOrder = msg;
    window.open(url, '_blank', 'noopener');
  }

  /* =========================================================
     ٩) توست
     ========================================================= */
  var toastEl = null, toastT = null;
  function toast(text) {
    if (!toastEl) return;
    toastEl.querySelector('span').textContent = text;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2100);
  }

  /* =========================================================
     ١٠) التشغيل
     ========================================================= */
  function init() {
    drawer = doc.getElementById('drawer');
    drBody = doc.getElementById('dr-body');
    drFoot = doc.getElementById('dr-foot');
    scrim = doc.getElementById('scrim');
    checkout = doc.getElementById('checkout');
    coForm = doc.getElementById('co-form');
    coPrev = doc.getElementById('co-prev-txt');
    coAfter = doc.getElementById('co-after');
    optDlg = doc.getElementById('opt');
    toastEl = doc.getElementById('toast');

    buildProducts();
    restore();
    products.forEach(sync);
    renderCart();
    updateCount();

    /* كل لينكات واتساب في الصفحة تاخد الرقم من الإعدادات */
    Array.prototype.forEach.call(doc.querySelectorAll('a[href*="wa.me/"]'), function (a) {
      a.href = 'https://wa.me/' + SHOP.whatsapp +
        '?text=' + encodeURIComponent('السلام عليكم، عايز أطلب من ' + SHOP.name);
    });

    ['cart-open', 'cart-open-bar'].forEach(function (id) {
      var b = doc.getElementById(id);
      if (b) b.addEventListener('click', function (e) { e.preventDefault(); openDrawer(); });
    });
    doc.getElementById('dr-close').addEventListener('click', closeDrawer);
    scrim.addEventListener('click', closeDrawer);

    if (optDlg) {
      optDlg.querySelector('.opt-cancel').addEventListener('click', function () { optDlg.close(); });
      optDlg.querySelector('.opt-add').addEventListener('click', function () {
        var p = optState.p;
        if (!p) return;
        addLine(p, optState.opt, optState.qty);
        optDlg.close();
        toast('اتضاف للسلة: ' + p.name);
      });
      optDlg.addEventListener('click', function (e) { if (e.target === optDlg) optDlg.close(); });
    }

    doc.getElementById('co-back').addEventListener('click', function () {
      closeCheckout();
      openDrawer();
    });

    Array.prototype.forEach.call(doc.querySelectorAll('input[name="otype"]'), function (r) {
      r.addEventListener('change', function () {
        var fld = doc.getElementById('co-addr').closest('.fld');
        fld.style.display = orderType() === 'pickup' ? 'none' : '';
        updatePreview();
      });
    });
    ['co-name', 'co-phone', 'co-addr', 'co-notes'].forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) el.addEventListener('input', updatePreview);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="pay"]'), function (r) {
      r.addEventListener('change', updatePreview);
    });

    coForm.addEventListener('submit', function (e) {
      e.preventDefault();
      send();
    });

    var copy = doc.getElementById('co-copy');
    if (copy) copy.addEventListener('click', function () {
      var msg = window.__lastOrder || buildOrderMessage(collect());
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(
          function () { toast('الرسالة اتنسخت'); },
          function () { toast('مش قادر أنسخ'); }
        );
      } else {
        toast('مش قادر أنسخ');
      }
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (optDlg && optDlg.open) return;
      if (checkout.classList.contains('is-open')) closeCheckout();
      else if (drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
