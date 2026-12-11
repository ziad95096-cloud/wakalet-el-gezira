/* مقدمة اللوجو: ٢.٨ ثانية وبعدها الصفحة تدخل، وبعدها الغمزة والابتسامة على بادج الهيرو.
   بتتخطى بأي لمسة أو زرار أو سكرول، وبتتشال خالص لو الجهاز طالب تقليل الحركة. */
(function () {
  'use strict';

  var intro = document.getElementById('intro');
  var body = document.body;
  if (!intro) { body.classList.remove('is-intro'); return; }

  var DURATION = 4200;
  var WINK_AT = 2200;
  var HERO_WINK_AT = 4300;
  var finished = false;
  var timer = null;

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    intro.classList.add('is-out');
    body.classList.remove('is-intro');
    setTimeout(function () { intro.style.display = 'none'; }, 480);
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) {
    intro.style.display = 'none';
    body.classList.remove('is-intro');
    return;
  }

  intro.classList.add('run');
  timer = setTimeout(finish, DURATION);

  /* الغمزة والابتسامة على بادج الهيرو، مرة واحدة في الصفحة، بعد ما المقدمة تخلص */
  var introBadge = intro.querySelector('.bd-svg');
  setTimeout(function () {
    if (introBadge) introBadge.classList.add('is-wink');
  }, WINK_AT);

  /* وبعد ما الصفحة تبان، نفس الغمزة على بادج الهيرو */
  var heroBadge = document.querySelector('.hero-mark-svg');
  setTimeout(function () {
    if (heroBadge) heroBadge.classList.add('is-wink');
  }, HERO_WINK_AT);

  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, finish, { once: true, passive: true });
  });

  var skip = intro.querySelector('.intro-skip');
  if (skip) skip.addEventListener('click', finish);

  /* لو الصفحة اتقفلت في نص المقدمة (تبويب في الخلفية) منسيبش المحتوى مخفي */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) setTimeout(finish, 60);
  });
})();
