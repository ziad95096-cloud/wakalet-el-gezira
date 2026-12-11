/* شاشة إتمام الطلب: بيانات العميل، التحقق، ومعاينة الرسالة.
   مفيش حسابات هنا — الأصناف والإجمالي من WG.cart، والنص من WG.order. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var SHOP = window.SHOP;
  var WG = window.WG;

  var box = document.getElementById('checkout');
  var form = document.getElementById('co-form');
  var preview = document.getElementById('co-prev-txt');

  function orderType() {
    var r = document.querySelector('input[name="otype"]:checked');
    return r ? r.value : 'delivery';
  }

  function payType() {
    var r = document.querySelector('input[name="pay"]:checked');
    return r ? r.value : 'cash';
  }

  function collect() {
    var type = orderType();
    return {
      name: (document.getElementById('co-name').value || '').trim(),
      phone: (document.getElementById('co-phone').value || '').replace(/[^\d]/g, ''),
      address: type === 'delivery' ? (document.getElementById('co-addr').value || '').trim() : '',
      notes: (document.getElementById('co-notes').value || '').trim(),
      type: type,
      pay: payType(),
      items: WG.cart.lines().slice(),
      total: WG.cart.total(),
      delivery: 0
    };
  }

  function summary() {
    var el = document.getElementById('co-sum');
    if (!el) return;
    el.innerHTML = '<span>' + WG.cart.count() + ' صنف — التوصيل ' +
      (SHOP.deliveryFree ? 'مجاني' : '—') + '</span>' +
      '<b>' + WG.price(WG.cart.total()) + '</b>';
  }

  function refresh() {
    if (!preview) return;
    preview.textContent = WG.order.text(collect());
  }

  function open() {
    if (!WG.cart.count()) return;
    WG.drawer.close();
    summary();
    refresh();
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('is-locked');
    setTimeout(function () {
      var f = document.getElementById('co-name');
      if (f) f.focus();
    }, 300);
  }

  function close() {
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('is-locked');
  }

  function mark(id, bad) {
    var field = document.getElementById(id);
    if (field && field.closest) field.closest('.fld').classList.toggle('is-bad', !!bad);
  }

  function validate(order) {
    var ok = true;

    if (order.name.length < 3) { mark('co-name', true); ok = false; } else mark('co-name', false);

    /* موبايلات مصر ١١ رقم: 010 / 011 / 012 / 015 */
    if (!/^01[0125]\d{8}$/.test(order.phone)) { mark('co-phone', true); ok = false; } else mark('co-phone', false);

    if (order.type === 'delivery' && order.address.length < 8) { mark('co-addr', true); ok = false; }
    else mark('co-addr', false);

    return ok;
  }

  function submit() {
    if (!WG.cart.count()) { WG.toast('السلة فاضية'); return; }

    var order = collect();
    if (!validate(order)) {
      var first = document.querySelector('.fld.is-bad input, .fld.is-bad textarea');
      if (first) first.focus();
      WG.toast('راجع البيانات الناقصة');
      return;
    }

    WG.order.send(order);
  }

  /* السلة بتفضل زي ما هي بعد الإرسال — العميل ممكن يعدّل ويبعت تاني */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    submit();
  });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="otype"]'), function (r) {
    r.addEventListener('change', function () {
      var addrField = document.getElementById('co-addr').closest('.fld');
      addrField.style.display = orderType() === 'pickup' ? 'none' : '';
      refresh();
    });
  });

  ['co-name', 'co-phone', 'co-addr', 'co-notes'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', refresh);
  });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="pay"]'), function (r) {
    r.addEventListener('change', refresh);
  });

  document.getElementById('co-back').addEventListener('click', function () {
    close();
    WG.drawer.open();
  });

  var copy = document.getElementById('co-copy');
  if (copy) {
    copy.addEventListener('click', function () {
      var msg = window.__lastOrder || WG.order.text(collect());
      if (!navigator.clipboard || !navigator.clipboard.writeText) { WG.toast('مش قادر أنسخ'); return; }
      navigator.clipboard.writeText(msg).then(
        function () { WG.toast('الرسالة اتنسخت'); },
        function () { WG.toast('مش قادر أنسخ'); }
      );
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box.classList.contains('is-open')) close();
  });

  WG.checkout = { open: open, close: close, collect: collect, refresh: refresh };
})();
