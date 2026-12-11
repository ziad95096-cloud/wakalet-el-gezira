/* مقدمة اللوجو: ١.٦ ثانية وبعدها الصفحة تدخل.
   بتتخطى بأي لمسة أو زرار أو سكرول، وبتتشال خالص لو الجهاز طالب تقليل الحركة. */
(function () {
  'use strict';

  var intro = document.getElementById('intro');
  var body = document.body;
  if (!intro) { body.classList.remove('is-intro'); return; }

  var DURATION = 1600;
  var finished = false;
  var timer = null;

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    intro.classList.add('is-out');
    body.classList.remove('is-intro');
    setTimeout(function () { intro.style.display = 'none'; }, 420);
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) {
    intro.style.display = 'none';
    body.classList.remove('is-intro');
    return;
  }

  intro.classList.add('run');
  timer = setTimeout(finish, DURATION);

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
