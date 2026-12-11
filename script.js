/* ============================================================
   وكالة الجزيرة — سكربت الصفحة
   1) هيدر ثابت + شريط الطلب تحت
   2) تابات المنيو
   3) ظهور العناصر مع السكرول
   4) تكبير صور المنيو (lightbox)
   ============================================================ */
(function () {
  'use strict';

  var head = document.getElementById('head');
  var bar = document.getElementById('bar');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (head) head.classList.toggle('is-stuck', y > 18);
    if (bar) bar.classList.toggle('is-on', y > 520);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- تابات المنيو ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) {
        panel.classList.toggle('is-on', on);
        if (on) panel.removeAttribute('hidden');
        else panel.setAttribute('hidden', '');
      }
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(tab);
      var next;
      if (e.key === 'ArrowLeft') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowRight') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else return;
      e.preventDefault();
      next.focus();
      select(next);
    });
  });

  /* ---------- ظهور العناصر ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- تكبير الصور ---------- */
  var lb = document.getElementById('lb');
  if (!lb || typeof lb.showModal !== 'function') return;

  var img = document.getElementById('lb-img');
  var cap = document.getElementById('lb-cap');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  var idx = 0;

  function show(i) {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    var el = items[idx];
    img.src = el.getAttribute('data-lb');
    img.alt = el.getAttribute('data-cap') || '';
    cap.textContent = el.getAttribute('data-cap') || '';
    if (!lb.open) lb.showModal();
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () { show(i); });
  });

  lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });

  lb.addEventListener('click', function (e) {
    if (e.target === lb) lb.close();
  });

  document.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx + 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx - 1); }
  });

  var startX = 0;
  lb.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 55) show(dx > 0 ? idx - 1 : idx + 1);
  }, { passive: true });
})();
