/* شريط التصنيفات: بيحدد القسم اللي انت فيه وانت بتنزل.
   مش بنستخدم IntersectionObserver هنا — الأقسام طويلة وبنحسب الأقرب لسقف الشاشة. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var bar = document.getElementById('catbar');
  if (!bar) return;

  var links = Array.prototype.slice.call(bar.querySelectorAll('.cat'));
  var sections = links.map(function (a) {
    var id = (a.getAttribute('href') || '').replace('#', '');
    return { link: a, el: id ? document.getElementById(id) : null };
  }).filter(function (s) { return s.el; });

  if (!sections.length) return;

  function offset() {
    var head = document.getElementById('head');
    var headH = head ? head.offsetHeight : 0;
    return headH + bar.offsetHeight + 8;
  }

  var ticking = false;
  function update() {
    ticking = false;
    var line = offset();
    var active = sections[0];

    sections.forEach(function (s) {
      var top = s.el.getBoundingClientRect().top;
      if (top - line <= 1) active = s;
    });

    /* آخر قسم: لو وصلنا لآخر الصفحة نفعّله */
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      active = sections[sections.length - 1];
    }

    sections.forEach(function (s) { s.link.classList.toggle('is-active', s === active); });

    /* نخلي الشريحة النشطة في نص الشريط */
    var l = active.link;
    if (bar.scrollWidth > bar.clientWidth) {
      var target = l.offsetLeft - (bar.clientWidth - l.offsetWidth) / 2;
      bar.scrollTo({ left: target, behavior: 'smooth' });
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
