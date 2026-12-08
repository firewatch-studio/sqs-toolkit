/*
  Firewatch Video Poster
  Keeps a Squarespace video block's thumbnail on screen until the video is
  actually playing, instead of a black box with a loading spinner.

  Needs both video-poster.css and video-poster.js.
  Applies automatically to every video block that has a thumbnail set.
*/

(function () {
  function attachPoster(video) {
    if (video.dataset.fwPoster) return;
    var src = video.getAttribute('data-poster') || video.getAttribute('poster');
    if (!src) return;
    video.dataset.fwPoster = '1';

    // Native poster too, as a second fallback (helps Safari)
    if (!video.getAttribute('poster')) video.setAttribute('poster', src);

    var wrap = video.closest('.plyr__video-wrapper') || video.parentElement;
    if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';

    var img = document.createElement('img');
    img.className = 'fw-poster';
    img.src = src;
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    wrap.appendChild(img);

    // Hide only once real frames are on screen
    function hide() {
      if (video.currentTime > 0 && video.readyState >= 3) img.classList.add('is-hidden');
    }

    // Bring the poster back if playback stalls before getting going
    function show() {
      if (video.currentTime < 0.2) img.classList.remove('is-hidden');
    }

    video.addEventListener('playing', hide);
    video.addEventListener('timeupdate', hide);
    video.addEventListener('waiting', show);
    video.addEventListener('emptied', show);
    hide();
  }

  function scan() {
    document.querySelectorAll('video[data-poster], video[poster]').forEach(attachPoster);
  }

  // Squarespace renders video blocks after page load, so watch for them
  scan();
  document.addEventListener('DOMContentLoaded', scan);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
