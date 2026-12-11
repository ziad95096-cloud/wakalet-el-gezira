/* سلة الطلب: السطور، الكمية، الإجمالي، والحفظ في المتصفح.
   مفيش أي رسم هنا — الدرج هو اللي بيرسم، والملف ده بيقول له إمتى يعيد الرسم. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var SHOP = window.SHOP;
  var WG = window.WG;
  var lines = [];
  var listeners = [];

  function find(pid, opt) {
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].pid === pid && lines[i].opt === opt) return lines[i];
    }
    return null;
  }

  function save() {
    try {
      localStorage.setItem(SHOP.storageKey, JSON.stringify(lines));
    } catch (e) {
      /* المتصفح ممكن يمنع التخزين (تصفح متخفي) — السلة بتكمل في الذاكرة */
    }
  }

  function notify() {
    save();
    listeners.forEach(function (fn) { fn(); });
  }

  /* سقف الكمية من الإعدادات، في مكان واحد بدل ما يتكرر في كل إضافة */
  function cap(q) {
    return Math.min(SHOP.maxQty, q);
  }

  function add(pid, optLabel, qty) {
    var product = WG.catalog.find(pid);
    if (!product) return;

    var opt = null;
    product.opts.forEach(function (o) { if (o.label === (optLabel || '')) opt = o; });
    if (!opt) opt = product.opts[0];

    var line = find(pid, opt.label);
    if (line) line.qty = cap(line.qty + qty);
    else lines.push({ pid: pid, name: product.name, opt: opt.label, price: opt.price, qty: cap(qty) });

    notify();
  }

  function setQty(pid, opt, q) {
    var line = find(pid, opt);
    if (!line) return;
    if (q <= 0) lines = lines.filter(function (l) { return l !== line; });
    else line.qty = cap(q);
    notify();
  }

  function remove(pid, opt) {
    lines = lines.filter(function (l) { return !(l.pid === pid && l.opt === opt); });
    notify();
  }

  function clear() {
    lines = [];
    notify();
  }

  /* مفيش حد بينادي qtyOf دلوقتي، qtyOfLine هي اللي شغالة — سايبها عشان السلة ممكن تحتاج إجمالي صنف */
  function qtyOf(pid) {
    return lines.reduce(function (a, l) { return l.pid === pid ? a + l.qty : a; }, 0);
  }

  function qtyOfLine(pid, opt) {
    var line = find(pid, opt);
    return line ? line.qty : 0;
  }

  function count() {
    return lines.reduce(function (a, l) { return a + l.qty; }, 0);
  }

  function total() {
    return lines.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
  }

  /* قرار: localStorage مش sessionStorage — العميل بيسيب الصفحة ويرجع بعد ساعة من نفس التليفون.
     وبنقارن كل سطر بالكتالوج وقت الاسترجاع، فالسعر القديم ما يفضلش محفوظ. */
  function restore() {
    var raw = null;
    try {
      raw = localStorage.getItem(SHOP.storageKey);
    } catch (e) {
      return;
    }
    if (!raw) return;

    var saved;
    try {
      saved = JSON.parse(raw);
    } catch (e) {
      return;
    }
    if (!Array.isArray(saved)) return;

    saved.forEach(function (l) {
      if (!l || !l.pid) return;
      var q = parseInt(l.qty, 10);
      if (!(q > 0)) return;
      add(l.pid, l.opt || '', q);
    });
  }

  WG.cart = {
    lines: function () { return lines; },
    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    count: count,
    total: total,
    qtyOf: qtyOf,
    qtyOfLine: qtyOfLine,
    onChange: function (fn) { listeners.push(fn); },
    restore: restore
  };

  restore();
})();
