/* إعدادات المطعم كلها في مكان واحد.
   الرقم والعنوان هنا بس — الأزرار ولينكات الواتساب والـJSON-LD كلهم بيقروا من الملف ده. */
window.SHOP = {
  name: 'وكالة الجزيرة',
  tagline: 'مشويات على الفحم وأسماك',

  /* الصيغة الدولية: 20 + الرقم بدون الصفر اللي في الأول */
  whatsapp: '201067815873',
  phone: '+201067815873',
  phones: ['+201067815873', '+201070299549'],

  address: 'بنها — الطريق السريع قبل الوحدة الصحية',
  city: 'بنها',
  country: 'EG',

  /* التوصيل مجاني زي ما هو مكتوب على المنيو */
  deliveryFree: true,
  /* 0 = مفيش حد أدنى. لو حطينا رقم، بيظهر تنبيه في السلة ومش بيمنع الإرسال */
  minOrder: 0,
  /* أقصى كمية للسطر — العميل بيغلط في الزرار */
  maxQty: 99,

  currency: 'ج',
  storageKey: 'aljazeera_cart_v2'
};

/* الملف ده بيتحمّل الأول، فالأدوات الصغيرة اللي بتتشارك بين المنيو والسلة والطلب قاعدة هنا
   بدل ملف utilities لوحده على شغلانة سطرين. */
window.WG = window.WG || {};

/* صيغة السعر الوحيدة في الموقع: رقم + العملة، ومفيش أي مكان بيكتب سعر لوحده */
window.WG.priceNum = function (n) {
  return (Math.round(n * 100) / 100).toLocaleString('en-US');
};
window.WG.price = function (n) {
  return window.WG.priceNum(n) + ' ' + window.SHOP.currency;
};

window.WG.esc = function (s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
