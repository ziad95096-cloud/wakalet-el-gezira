/* المنيو في الـHTML هو مصدر الحقيقة.
   بنقرا البلوكات اللي عليها data-item وخانات السعر اللي جواها، ونبني منها أصناف قابلة للطلب.
   لو السعر اتغير في الماركب، بيتغير في السلة وفي الرسالة لوحده. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var WG = window.WG;
  var catalog = { products: [], byId: {} };

  function txt(el) {
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function build() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-item]'), function (block) {
      var nameEl = block.querySelector('.item-name');
      if (!nameEl) return;

      var subEl = nameEl.querySelector('small');
      var name = txt(nameEl.cloneNode(true)).replace(txt(subEl), '').trim();
      if (!name) return;

      var opts = [];
      Array.prototype.forEach.call(block.querySelectorAll('.chip'), function (chip) {
        var price = parseFloat(chip.getAttribute('data-price'));
        if (!(price > 0)) return;
        var label = chip.getAttribute('data-opt') || '';

        /* الرقم الظاهر على الخانة بيتكتب من نفس دالة السعر، فمفيش صيغتين */
        var num = chip.querySelector('.chip-v b');
        if (num) num.textContent = WG.priceNum(price);

        if (!chip.querySelector('.chip-n')) {
          var badge = document.createElement('span');
          badge.className = 'chip-n';
          chip.appendChild(badge);
        }

        opts.push({ label: label, price: price, chip: chip });
      });

      if (!opts.length) return;

      var id = name + '|' + opts.map(function (o) { return o.label; }).join(',');
      if (catalog.byId[id]) {
        /* نفس الصنف مكرر في قسمين — نضم الخانات على نفس السطر في السلة */
        catalog.byId[id].chips = catalog.byId[id].chips.concat(opts.map(function (o) { return o.chip; }));
        return;
      }

      var product = {
        id: id,
        name: name,
        sub: subEl ? txt(subEl) : '',
        opts: opts,
        chips: opts.map(function (o) { return o.chip; })
      };
      catalog.byId[id] = product;
      catalog.products.push(product);
    });
  }

  catalog.find = function (pid) {
    return catalog.byId[pid] || null;
  };

  WG.catalog = catalog;
  build();
})();
