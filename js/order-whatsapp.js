/* نص الطلب ولينك الواتساب.
   قرار: بنفتح wa.me من المتصفح بدل أي API — مفيش سيرفر ندفع عليه،
   والرسالة بتوصل من رقم العميل على رقم المطعم، فالمطعم يقدر يرد عليه. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var SHOP = window.SHOP;
  var WG = window.WG;

  var TYPE_LABEL = { delivery: 'توصيل للعنوان', pickup: 'استلام من الفرع' };
  var PAY_LABEL = { cash: 'كاش عند الاستلام', instapay: 'انستاباي', voda: 'فودافون كاش' };

  function text(order) {
    var out = [];
    out.push('طلب جديد من موقع ' + SHOP.name);
    out.push('');

    order.items.forEach(function (it, i) {
      out.push((i + 1) + ') ' + it.name + (it.opt ? ' — ' + it.opt : '') +
        ' × ' + it.qty + ' = ' + WG.price(it.price * it.qty));
    });

    out.push('');
    out.push('الإجمالي: ' + WG.price(order.total));
    out.push('التوصيل: ' + (SHOP.deliveryFree ? 'مجاني' : WG.price(order.delivery)));
    out.push('');
    out.push('الاسم: ' + order.name);
    out.push('التليفون: ' + order.phone);
    out.push('نوع الطلب: ' + TYPE_LABEL[order.type]);
    if (order.address) out.push('العنوان: ' + order.address);
    out.push('الدفع: ' + PAY_LABEL[order.pay]);
    if (order.notes) out.push('ملاحظات: ' + order.notes);

    return out.join('\n');
  }

  function url(order) {
    return 'https://wa.me/' + SHOP.whatsapp + '?text=' + encodeURIComponent(text(order));
  }

  function send(order) {
    var link = url(order);

    /* بنسيب اللينك على الصفحة كمان، لو المتصفح منع النافذة الجديدة */
    var fallback = document.getElementById('co-link');
    if (fallback) fallback.href = link;

    var after = document.getElementById('co-after');
    if (after) {
      after.classList.add('is-on');
      after.scrollIntoView({ block: 'nearest' });
    }

    window.__lastOrder = text(order);
    window.open(link, '_blank', 'noopener');
  }

  /* كل لينكات الواتساب في الصفحة بتاخد الرقم من الإعدادات */
  function wireLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-wa], a[href*="wa.me/"]'), function (a) {
      a.href = 'https://wa.me/' + SHOP.whatsapp +
        '?text=' + encodeURIComponent('السلام عليكم، عايز أطلب من ' + SHOP.name);
    });
  }

  WG.order = { text: text, url: url, send: send, TYPE_LABEL: TYPE_LABEL, PAY_LABEL: PAY_LABEL };
  wireLinks();
})();
