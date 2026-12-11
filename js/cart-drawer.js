/* درج السلة: خانات السعر اللي في المنيو، العدّاد، والدرج نفسه.
   الملف ده بيرسم بس — الأرقام من WG.cart، والأصناف من WG.catalog. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var SHOP = window.SHOP;
  var WG = window.WG;

  var drawer = document.getElementById('drawer');
  var drBody = document.getElementById('dr-body');
  var drFoot = document.getElementById('dr-foot');
  var scrim = document.getElementById('scrim');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function toast(message) {
    if (!toastEl) return;
    toastEl.querySelector('span').textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2100);
  }

  function lock(on) {
    document.documentElement.classList.toggle('is-locked', !!on);
  }

  function open() {
    if (toastEl) toastEl.classList.remove('is-on');
    render();
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add('is-open'); });
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    lock(true);
    var closeBtn = drawer.querySelector('.dr-x');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-open');
    setTimeout(function () { scrim.hidden = true; }, 260);
    lock(false);
  }

  /* خانات السعر: كل خانة بتعرف لوحدها كام واحدة في السلة */
  function paintChips() {
    WG.catalog.products.forEach(function (product) {
      product.opts.forEach(function (opt) {
        var n = WG.cart.qtyOfLine(product.id, opt.label);
        opt.chip.classList.toggle('is-in', n > 0);
        var badge = opt.chip.querySelector('.chip-n');
        if (badge) badge.textContent = n > 0 ? n : '';
        opt.chip.setAttribute('aria-label',
          (opt.label ? opt.label + ' — ' : '') + product.name + ' — ' + WG.price(opt.price));
      });
    });
  }

  function lineStepper(index, qty) {
    return '<div class="step">' +
      '<button type="button" data-step="1" data-i="' + index + '" aria-label="زيادة">+</button>' +
      '<span class="st-q">' + qty + '</span>' +
      '<button type="button" data-step="-1" data-i="' + index + '" aria-label="تقليل">−</button>' +
      '</div>';
  }

  function render() {
    var lines = WG.cart.lines();
    var scroll = drBody.scrollTop;

    if (!lines.length) {
      drBody.innerHTML = '<div class="dr-empty"><b>السلة فاضية</b>' +
        'دوس على سعر أي صنف في المنيو، وهتلاقيه هنا.</div>';
    } else {
      drBody.innerHTML = lines.map(function (line, i) {
        return '<div class="dr-item">' +
          '<div>' +
          '<p class="dr-nm">' + WG.esc(line.name) + '</p>' +
          (line.opt ? '<p class="dr-opt">' + WG.esc(line.opt) + '</p>' : '') +
          '<p class="dr-pr"><b>' + WG.price(line.price) + '</b> للوحدة</p>' +
          '</div>' +
          '<div class="dr-line"><span class="dr-tot">' + WG.price(line.price * line.qty) + '</span></div>' +
          '<div class="dr-line dr-stepline">' + lineStepper(i, line.qty) + '</div>' +
          '<button type="button" class="dr-rm" data-rm="' + i + '">مسح الصنف</button>' +
          '</div>';
      }).join('');

      Array.prototype.forEach.call(drBody.querySelectorAll('[data-rm]'), function (btn) {
        btn.addEventListener('click', function () {
          var line = WG.cart.lines()[parseInt(btn.getAttribute('data-rm'), 10)];
          if (line) WG.cart.remove(line.pid, line.opt);
        });
      });

      Array.prototype.forEach.call(drBody.querySelectorAll('[data-step]'), function (btn) {
        btn.addEventListener('click', function () {
          var line = WG.cart.lines()[parseInt(btn.getAttribute('data-i'), 10)];
          if (line) WG.cart.setQty(line.pid, line.opt, line.qty + parseInt(btn.getAttribute('data-step'), 10));
        });
      });
    }

    /* الكمية بتتغير والدرج مفتوح، وإعادة الرسم بتصفّر السكرول — بنرجّعه مكانه */
    drBody.scrollTop = scroll;

    var sub = WG.cart.total();
    var min = SHOP.minOrder || 0;
    var minNote = (min && sub < min)
      ? '<p class="dr-min">الحد الأدنى للطلب ' + WG.price(min) + ' — ناقص ' + WG.price(min - sub) + '.</p>'
      : '';

    drFoot.innerHTML =
      '<div class="dr-row"><span>عدد الأصناف</span><b>' + WG.cart.count() + '</b></div>' +
      '<div class="dr-row"><span>التوصيل</span><b>' + (SHOP.deliveryFree ? 'مجاني' : '—') + '</b></div>' +
      '<div class="dr-sum"><span>الإجمالي</span><b>' + WG.price(sub) + '</b></div>' +
      minNote +
      '<button type="button" class="dr-go" id="dr-go"' + (lines.length ? '' : ' disabled') + '>إتمام الطلب</button>' +
      (lines.length ? '<button type="button" class="dr-clear" id="dr-clear">تفريغ السلة</button>' : '');

    document.getElementById('dr-go').addEventListener('click', WG.checkout.open);

    var clearBtn = document.getElementById('dr-clear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      WG.cart.clear();
      toast('السلة اتفضّت');
    });
  }

  function updateBadge() {
    var n = WG.cart.count();

    var headCount = document.getElementById('cart-count');
    if (headCount) {
      headCount.textContent = n;
      headCount.classList.toggle('is-on', n > 0);
    }

    var barCount = document.getElementById('bar-count');
    if (barCount) barCount.textContent = n;

    var btn = document.getElementById('cart-open');
    if (btn && n > 0) {
      btn.classList.remove('is-bump');
      void btn.offsetWidth;
      btn.classList.add('is-bump');
    }
  }

  /* دوس على السعر → يتضاف على طول. الكمية تتعدل من الدرج. */
  WG.catalog.products.forEach(function (product) {
    product.opts.forEach(function (opt) {
      opt.chip.addEventListener('click', function () {
        WG.cart.add(product.id, opt.label, 1);
        toast('اتضاف للسلة: ' + product.name + (opt.label ? ' — ' + opt.label : ''));
      });
    });
  });

  WG.cart.onChange(function () {
    paintChips();
    render();
    updateBadge();
  });

  paintChips();
  render();
  updateBadge();

  ['cart-open', 'cart-open-bar'].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
  });

  document.getElementById('dr-close').addEventListener('click', close);
  scrim.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
  });

  WG.drawer = { open: open, close: close, render: render };
  WG.toast = toast;
})();
