(function () {
  'use strict';
  var d = document;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile nav: close on link tap or Escape */
  var toggle = d.getElementById('nav-toggle');
  if (toggle) {
    d.querySelectorAll('.site-nav a').forEach(function (a) {
      a.addEventListener('click', function () { toggle.checked = false; });
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.checked) { toggle.checked = false; toggle.focus(); }
    });
  }

  /* Header turns solid once the page scrolls */
  var header = d.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* Run a callback once each element scrolls into view */
  function onVisible(els, threshold, cb, margin) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); }
      });
    }, { threshold: threshold, rootMargin: margin || '0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  var animate = 'IntersectionObserver' in window && !reduce;

  /* Reveal on scroll */
  var targets = d.querySelectorAll('.grid .listing,.strip .listing,.service,.cols>div,.team>div,.panel,.story,.quote,.stat,.pull');
  targets.forEach(function (el) {
    el.classList.add('reveal');
    el.style.transitionDelay = (Array.prototype.indexOf.call(el.parentNode.children, el) % 4) * 80 + 'ms';
  });
  if (animate) onVisible(targets, 0.12, function (el) { el.classList.add('in'); });
  else targets.forEach(function (el) { el.classList.add('in'); });

  /* Listings: working filters */
  var filters = d.querySelector('.filters');
  if (filters) {
    var cards = [].slice.call(d.querySelectorAll('.grid .listing'));
    var none = d.querySelector('.none'), count = d.querySelector('.count'), f = filters.elements;
    var apply = function () {
      var range = f.price.value.split('-'), lo = +range[0] || 0, hi = +range[1] || Infinity;
      var beds = +f.beds.value || 0, n = 0;
      cards.forEach(function (c) {
        var D = c.dataset, price = +D.price;
        var ok = (!f.loc.value || D.area === f.loc.value) && price >= lo && price < hi &&
                 +D.beds >= beds && (!f.setting.value || D.setting === f.setting.value);
        c.hidden = !ok;
        c.classList.remove('e', 'o1', 'o2');
        if (ok) {
          if (n % 2) c.classList.add('e');
          if (n % 3 === 1) c.classList.add('o1');
          if (n % 3 === 2) c.classList.add('o2');
          n++;
        }
      });
      none.hidden = n > 0;
      count.textContent = n + (n === 1 ? ' home' : ' homes');
    };
    filters.addEventListener('change', apply);
    filters.addEventListener('reset', function () { setTimeout(apply, 0); });
  }

  /* Contact form: friendly validation and confirmation */
  var form = d.querySelector('form[data-contact]');
  if (form) {
    form.addEventListener('input', function (e) {
      var m = e.target.parentNode.querySelector('.err');
      if (m) { m.remove(); e.target.removeAttribute('aria-invalid'); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (el) {
        var old = el.parentNode.querySelector('.err'), bad = !el.checkValidity() || !el.value.trim();
        if (old) old.remove();
        if (bad) {
          var m = d.createElement('p');
          m.className = 'err'; m.id = el.id + '-err';
          m.textContent = el.type === 'email' ? 'Please enter a valid email address.' : 'This field is required.';
          el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', m.id);
          el.parentNode.appendChild(m);
          firstBad = firstBad || el;
        }
      });
      if (firstBad) { firstBad.focus(); return; }
      var first = form.querySelector('#name').value.trim().split(/\s+/)[0];
      var box = d.createElement('div'), h = d.createElement('h2'), p = d.createElement('p');
      box.className = 'thanks'; box.tabIndex = -1; box.setAttribute('role', 'status');
      h.textContent = 'Thank you, ' + first + '.';
      p.textContent = 'Your message is on its way to our partners. Expect to hear from us within one business day.';
      box.appendChild(h); box.appendChild(p);
      form.replaceWith(box); box.focus();
    });
  }

  /* Client stories: count-up stats */
  var counters = d.querySelectorAll('[data-count]');
  if (animate) {
    counters.forEach(function (el) { el.textContent = '0'; });
    onVisible(counters, 0.6, function (el) {
      var end = +el.dataset.count, t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / 1600, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, '0px 0px -20% 0px');
  }

  /* Client stories: buyer / seller filter */
  var chips = d.querySelectorAll('.chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var want = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip); });
      d.querySelectorAll('[data-role]').forEach(function (el) {
        el.hidden = !(want === 'all' || el.dataset.role === want);
      });
    });
  });
})();
