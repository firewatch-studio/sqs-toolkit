/*
  Firewatch Marquee
  Loops the items of any summary block whose section ID contains -marquee.

  - Measures the real width of one set of items and loops by that exact amount,
    so there is no jump at the loop point.
  - Adds as many copies as needed to fill the screen.
  - Eases to a stop when a mouse hovers the items, and eases back on leave.
  - Speed comes from the --marquee-speed CSS variable, in pixels per second.
*/
(function () {
  var SECTION = '.page-section[id*="-marquee"]';
  var EASE_SECONDS = 0.6;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var canHover = window.matchMedia('(hover: hover)');

  function cloneItem(item) {
    var clone = item.cloneNode(true);
    clone.setAttribute('data-fw-clone', 'true');
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(function (el) {
      el.removeAttribute('id');
    });
    clone.querySelectorAll('a, button').forEach(function (el) {
      el.setAttribute('tabindex', '-1');
    });
    clone.querySelectorAll('img[data-src]').forEach(function (img) {
      if (!img.getAttribute('src')) img.src = img.dataset.src;
    });
    return clone;
  }

  function speedFor(section) {
    var value = parseFloat(getComputedStyle(section).getPropertyValue('--marquee-speed'));
    return value > 0 ? value : 60;
  }

  function setup(section, list) {
    var originals = Array.from(list.children);
    if (!originals.length) return;

    var state = { anim: null, rate: 1, target: 1, raf: null, width: 0 };

    function build() {
      if (state.anim) state.anim.cancel();
      list.querySelectorAll('[data-fw-clone]').forEach(function (el) {
        el.remove();
      });

      // One copy of the set, used to measure its exact width (margins and gaps included)
      originals.forEach(function (item) {
        list.appendChild(cloneItem(item));
      });
      var firstClone = list.querySelector('[data-fw-clone]');
      var setWidth = firstClone.offsetLeft - originals[0].offsetLeft;
      if (setWidth <= 0) return;

      // Enough extra copies that the screen is always covered
      var copies = Math.max(1, Math.ceil(section.clientWidth / setWidth));
      for (var i = 1; i < copies; i++) {
        originals.forEach(function (item) {
          list.appendChild(cloneItem(item));
        });
      }

      state.width = section.clientWidth;
      state.anim = list.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(' + -setWidth + 'px)' }],
        { duration: (setWidth / speedFor(section)) * 1000, iterations: Infinity }
      );
      state.anim.playbackRate = state.rate;
      if (reduceMotion.matches) state.anim.pause();
    }

    function easeTo(target) {
      state.target = target;
      if (state.raf) return;
      var last = performance.now();
      function step(now) {
        var change = (now - last) / 1000 / EASE_SECONDS;
        last = now;
        var diff = state.target - state.rate;
        if (Math.abs(diff) <= change) {
          state.rate = state.target;
          state.raf = null;
        } else {
          state.rate += diff > 0 ? change : -change;
          state.raf = requestAnimationFrame(step);
        }
        if (state.anim) state.anim.playbackRate = state.rate;
      }
      state.raf = requestAnimationFrame(step);
    }

    if (canHover.matches) {
      list.addEventListener('mouseenter', function () { easeTo(0); });
      list.addEventListener('mouseleave', function () { easeTo(1); });
    }

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (section.clientWidth !== state.width) build();
      }, 200);
    });

    build();
  }

  function init() {
    document.querySelectorAll(SECTION).forEach(function (section) {
      var list = section.querySelector('.summary-item-list');
      if (!list || list.dataset.fwMarquee) return;
      list.dataset.fwMarquee = 'true';
      setup(section, list);
    });
  }

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }
})();
