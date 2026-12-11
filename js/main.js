/* ============================================================
   وكالة الجزيرة — سلوك الصفحة
   ١) السنة في الفوتر
   ٢) هيدر ثابت + شريط الموبايل
   ٣) قائمة الموبايل
   ٤) تتبّع القسم الظاهر (المنيو + النافبار)
   ٥) تكبير الصور
   ============================================================ */
(function () {
  'use strict';

  var doc = document;

  /* ---------- ١) السنة ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- ٢) الهيدر والشريط ---------- */
  var head = doc.getElementById('head');
  var bar = doc.getElementById('bar');

  function onScroll() {
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    if (head) head.classList.toggle('is-stuck', y > 4);
    if (bar) bar.classList.toggle('is-on', y > 320);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- ٣) قائمة الموبايل ---------- */
  var toggle = doc.getElementById('nav-toggle');
  if (toggle && head) {
    toggle.addEventListener('click', function () {
      var open = head.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    head.addEventListener('click', function (e) {
      if (e.target.closest('.site-nav a')) {
        head.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- ٤) تتبّع القسم ---------- */
  function spy(links, selector) {
    if (!('IntersectionObserver' in window) || !links.length) return;
    var targets = Array.prototype.filter.call(
      doc.querySelectorAll(selector),
      function (el) { return el.id; }
    );
    if (!targets.length) return;

    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var active = null;
      targets.forEach(function (t) { if (visible[t.id]) active = t.id; });
      if (!active) return;
      links.forEach(function (a) {
        var href = a.getAttribute('href') || '';
        a.classList.toggle('is-active', href === '#' + active);
      });
    }, { rootMargin: '-96px 0px -62% 0px', threshold: 0 });

    targets.forEach(function (t) { io.observe(t); });
  }

  spy(Array.prototype.slice.call(doc.querySelectorAll('.menu-nav a')), '.menu-section');
  spy(Array.prototype.slice.call(doc.querySelectorAll('.site-nav a')), 'section[id]');

  /* ---------- ٥) تكبير الصور ---------- */
  var lb = doc.getElementById('lb');
  if (!lb || typeof lb.showModal !== 'function') return;

  var img = doc.getElementById('lb-img');
  var cap = doc.getElementById('lb-cap');
  var items = Array.prototype.slice.call(doc.querySelectorAll('[data-lb]'));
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
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  doc.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx + 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx - 1); }
  });

  var startX = 0;
  lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 55) show(dx > 0 ? idx - 1 : idx + 1);
  }, { passive: true });
})();
