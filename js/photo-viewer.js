/* تكبير صور الأكل وصفحات المنيو المطبوع.
   dialog واحد بيتعاد استخدامه لكل الصور اللي عليها data-lb — مفيش مكتبة جاليري. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var lb = document.getElementById('lb');
  if (!lb || typeof lb.showModal !== 'function') return;

  var img = document.getElementById('lb-img');
  var cap = document.getElementById('lb-cap');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  var index = 0;

  function show(i) {
    if (!items.length) return;
    index = (i + items.length) % items.length;

    var el = items[index];
    img.src = el.getAttribute('data-lb');
    img.alt = el.getAttribute('data-cap') || '';
    cap.textContent = el.getAttribute('data-cap') || '';

    if (!lb.open) lb.showModal();
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () { show(i); });
  });

  lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  /* في RTL السهم الشمال بيروح للي بعده */
  document.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index - 1); }
  });

  var startX = 0;
  lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 55) show(dx > 0 ? index - 1 : index + 1);
  }, { passive: true });
})();
