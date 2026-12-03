(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-solid', window.scrollY > 40);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-drop > a').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (nav.classList.contains('is-open')) {
          e.preventDefault();
          var parent = link.parentElement;
          parent.classList.toggle('is-open');
        }
      });
    });
  }

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var year = document.getElementById('footer-year');
  if (year) year.textContent = String(new Date().getFullYear());
})();


(function () {
  if (location.pathname.replace(/\/$/, '') .endsWith('/index.html')) {
    var clean = location.pathname.replace(/index\.html$/, '');
    history.replaceState(null, '', clean + location.search + location.hash);
  }
})();
