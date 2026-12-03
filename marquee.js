/*
  Firewatch Marquee
  Duplicates the items in any summary block whose section ID contains -marquee,
  so marquee.css can loop them seamlessly.
*/
(function () {
  function initMarquees() {
    document.querySelectorAll('.page-section[id*="-marquee"] .summary-item-list').forEach(function (list) {
      if (list.dataset.fwMarquee) return;
      list.dataset.fwMarquee = 'true';

      Array.from(list.children).forEach(function (item) {
        var clone = item.cloneNode(true);

        // Keep screen readers and keyboard users from hitting every item twice
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach(function (el) {
          el.removeAttribute('id');
        });
        clone.querySelectorAll('a').forEach(function (a) {
          a.setAttribute('tabindex', '-1');
        });

        // Make sure lazy-loaded images still show in the copies
        clone.querySelectorAll('img[data-src]').forEach(function (img) {
          if (!img.getAttribute('src')) img.src = img.dataset.src;
        });

        list.appendChild(clone);
      });
    });
  }

  if (document.readyState === 'complete') {
    initMarquees();
  } else {
    window.addEventListener('load', initMarquees);
  }
})();
