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


/* 首页唯一化：/index.html 统一指向站点根地址。
   静态托管无法配置服务端 301，线上使用客户端跳转；本地预览仅改写地址栏。 */
(function () {
  var path = location.pathname;
  if (!/\/index\.html$/.test(path)) return;
  var clean = path.replace(/index\.html$/, '') || '/';
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    location.replace(location.origin + clean + location.search + location.hash);
  } else if (location.protocol !== 'file:') {
    history.replaceState(null, '', clean + location.search + location.hash);
  }
})();

/* 资讯列表：每行三张、每页三行，客户端翻页（全部条目仍保留在 HTML 中供抓取） */
(function () {
  'use strict';
  var grids = document.querySelectorAll('.inews-grid[data-paginate]');
  if (!grids.length) return;

  grids.forEach(function (grid) {
    var items = Array.prototype.slice.call(grid.querySelectorAll('.inews-item'));
    if (!items.length) return;
    var size = parseInt(grid.getAttribute('data-page-size'), 10) || 9;
    var pages = Math.ceil(items.length / size);

    var pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label', '列表分页');
    grid.parentNode.insertBefore(pager, grid.nextSibling);

    var summary = document.querySelector('[data-list-summary]');
    if (summary) summary.textContent = '共 ' + items.length + ' 条，按发布时间排序，每页 ' + size + ' 条。';

    function currentPage() {
      var p = parseInt(new URLSearchParams(location.search).get('p'), 10);
      return p >= 1 && p <= pages ? p : 1;
    }

    function render(page) {
      items.forEach(function (el, i) { el.hidden = (i < (page - 1) * size || i >= page * size); });
      pager.innerHTML = '';
      var buttons = [];
      buttons.push({ label: '上一页', page: page - 1, disabled: page <= 1 });
      for (var i = 1; i <= pages; i++) buttons.push({ label: String(i), page: i, current: i === page });
      buttons.push({ label: '下一页', page: page + 1, disabled: page >= pages });

      buttons.forEach(function (cfg) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pager__btn' + (cfg.current ? ' is-current' : '');
        btn.textContent = cfg.label;
        if (cfg.disabled) btn.disabled = true;
        if (cfg.current) btn.setAttribute('aria-current', 'page');
        btn.addEventListener('click', function () {
          if (cfg.disabled || cfg.page === page) return;
          var params = new URLSearchParams(location.search);
          params.set('p', String(cfg.page));
          history.replaceState(null, '', location.pathname + '?' + params.toString() + location.hash);
          render(cfg.page);
          var head = document.querySelector('.section-head');
          if (head && head.scrollIntoView) head.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        pager.appendChild(btn);
      });
    }

    render(currentPage());
  });
})();
