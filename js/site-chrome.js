/* حاجات الصفحة الثابتة: الهيدر، قائمة الموبايل، السنة، وبيانات المطعم لمحركات البحث. */
window.WG = window.WG || {};
(function () {
  'use strict';

  var SHOP = window.SHOP;
  var head = document.getElementById('head');
  var toggle = document.getElementById('nav-toggle');

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ظل خفيف على الهيدر لما تنزل */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking || !head) return;
    ticking = true;
    requestAnimationFrame(function () {
      head.classList.toggle('is-stuck', window.scrollY > 6);
      ticking = false;
    });
  }, { passive: true });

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

  /* بيانات المطعم لمحركات البحث — كلها من shop-settings.js، ومفيش مواعيد لأنها مش معروفة */
  var data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: SHOP.name,
    description: SHOP.tagline + ' — ' + SHOP.address,
    servesCuisine: ['مشويات', 'أسماك', 'مأكولات مصرية'],
    telephone: SHOP.phones,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SHOP.address,
      addressLocality: SHOP.city,
      addressCountry: SHOP.country
    },
    url: location.origin + '/',
    hasMenu: location.origin + '/#menu',
    acceptsReservations: false,
    paymentAccepted: 'كاش، انستاباي، فودافون كاش'
  };

  var tag = document.createElement('script');
  tag.type = 'application/ld+json';
  tag.textContent = JSON.stringify(data);
  document.head.appendChild(tag);
})();
