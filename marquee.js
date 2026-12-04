/*
  Firewatch Marquee
  Loops the items of any summary block whose section ID contains -marquee.

  - Measures the real width of one set of items and loops by that exact amount,
    so there is no jump or gap at the loop point.
  - Re-measures whenever the items change size (images loading, site CSS,
    Squarespace re-rendering the block, window resizing), keeping its place.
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

    var state = { anim: null, rate: 1, target: 1, raf: null, setWidth: 0, screen: 0 };

    // Width of one full set, margins and gaps included
    function measureSet() {
      var firstClone = list.querySelector('[data-fw-clone]');
      if (firstClone) return firstClone.offsetLeft - originals[0].offsetLeft;
      var last = originals[originals.length - 1];
      var style = getComputedStyle(last);
      return last.offsetLeft + last.offsetWidth + parseFloat(style.marginRight || 0) - originals[0].offsetLeft;
    }

    function build() {
      // Remember where we were so a rebuild doesn't visibly jump
      var progress = 0;
      if (state.anim && state.anim.effect) {
        var duration = state.anim.effect.getTiming().duration;
        progress = duration ? (state.anim.currentTime % duration) / duration : 0;
        state.anim.cancel();
      }

      list.querySelectorAll('[data-fw-clone]').forEach(function (el) {
        el.remove();
      });
      originals.forEach(function (item) {
        list.appendChild(cloneItem(item));
      });

      var setWidth = measureSet();
      if (setWidth <= 0) return;

      var copies = Math.max(1, Math.ceil(section.clientWidth / setWidth));
      for (var i = 1; i < copies; i++) {
        originals.forEach(function (item) {
          list.appendChild(cloneItem(item));
        });
      }

      state.setWidth = setWidth;
      state.screen = section.clientWidth;

      var ms = (setWidth / speedFor(section)) * 1000;
      state.anim = list.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(' + -setWidth + 'px)' }],
        { duration: ms, iterations: Infinity }
      );
      state.anim.currentTime = progress * ms;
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

    // Rebuild only when the set width or screen width actually changed
    var checkTimer;
    function check() {
      clearTimeout(checkTimer);
      checkTimer = setTimeout(function () {
        if (Math.abs(measureSet() - state.setWidth) > 1 || section.clientWidth !== state.screen) {
          build();
        }
      }, 150);
    }

    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(check);
      observer.observe(section);
      originals.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      window.addEventListener('resize', check);
    }
    list.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', check);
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
