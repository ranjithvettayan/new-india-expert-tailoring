/* New India Expert Tailoring — App (fixed, accessible, no external libs) */
(function () {
  'use strict';

  /* ---------- Preloader (lightweight, with fallback) ---------- */
  var preloader = document.getElementById('preloader');
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add('done');
    setTimeout(function () { preloader.style.display = 'none'; }, 600);
  }
  window.addEventListener('load', hidePreloader);
  setTimeout(hidePreloader, 2500); // fallback if load is slow

  /* ---------- Header scroll state ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
    var backTop = document.getElementById('backTop');
    if (backTop) backTop.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
        toggle.focus();
      }
    });
  }

  /* ---------- Read more (generic, data-driven) ---------- */
  document.querySelectorAll('[data-readmore]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-readmore'));
      if (!target) return;
      var expanded = target.classList.toggle('show');
      btn.textContent = expanded ? 'Read less' : 'Read more';
      btn.setAttribute('aria-expanded', String(expanded));
    });
  });

  /* ---------- FAQ accordion (accessible) ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      panel.style.maxHeight = isOpen ? panel.scrollHeight + 'px' : '0px';
    });
  });

  /* ---------- Filter (fabrics + designs gallery) ---------- */
  document.querySelectorAll('.filter-bar').forEach(function (bar) {
    var buttons = bar.querySelectorAll('.filter-btn');
    var grid = document.querySelector(bar.getAttribute('data-filter-target') || '.gallery-grid');
    if (!grid) return;
    var items = grid.querySelectorAll('[data-category]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        items.forEach(function (item) {
          var cats = (item.getAttribute('data-category') || '').split(/\s+/);
          var show = filter === 'all' || cats.indexOf(filter) > -1;
          item.classList.toggle('hidden', !show);
        });
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var duration = 1400;
        var start = null;
        function tick(ts) {
          if (!start) start = ts;
          var progress = Math.min((ts - start) / duration, 1);
          el.textContent = Math.round(target * progress) + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Footer year + back to top ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  var backTop = document.getElementById('backTop');
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Contact form: basic validation feedback ---------- */
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      var phone = form.querySelector('[name="phone"]');
      if (phone && phone.value.replace(/\D/g, '').length < 10) {
        e.preventDefault();
        phone.focus();
        phone.setAttribute('aria-invalid', 'true');
        alert('Please enter a valid 10-digit mobile number.');
      }
    });
  }

  /* ---------- Light / dark theme ---------- */
  (function themeToggle() {
    var root = document.documentElement;
    var btn = document.getElementById('themeToggle');
    var altBtns = document.querySelectorAll('[data-theme-toggle]');
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!btn && !altBtns.length) return;

    function current() {
      return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function paint() {
      var dark = current() === 'dark';
      if (btn) {
        btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
      }
      if (meta) meta.setAttribute('content', dark ? '#0E0C0A' : '#FAF7F1');
      altBtns.forEach(function (b) {
        b.textContent = dark ? '☀️ Light mode' : '🌙 Dark mode';
      });
    }

    function set(mode) {
      root.setAttribute('data-theme', mode);
      try { localStorage.setItem('nit-theme', mode); } catch (e) {}
      paint();
    }

    function toggle() { set(current() === 'dark' ? 'light' : 'dark'); }

    if (btn) btn.addEventListener('click', toggle);
    altBtns.forEach(function (b) { b.addEventListener('click', toggle); });

    /* follow the OS only while the visitor has not chosen manually */
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        var saved = null;
        try { saved = localStorage.getItem('nit-theme'); } catch (err) {}
        if (!saved) { root.setAttribute('data-theme', e.matches ? 'dark' : 'light'); paint(); }
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }

    paint();
  })();

})();
