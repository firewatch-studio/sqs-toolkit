/*
  Firewatch Video Poster
  Keeps a Squarespace video block's thumbnail on screen until the video is
  actually playing, instead of a black box with a loading spinner.

  Needs both video-poster.css and video-poster.js.
  Applies automatically to every video block that has a thumbnail set.
*/

(function () {
  function posterFor(video) {
    return video.getAttribute('data-poster') || video.getAttribute('poster');
  }

  // Put the thumbnail on Squarespace's loading screen, which sits above the video
  function styleLoadingScreen(video, src) {
    var player = video.closest('.plyr') || video.closest('.sqs-block');
    if (!player) return;
    var screen = player.querySelector('.video-player__loading-screen');
    if (!screen || screen.classList.contains('fw-has-poster')) return;
    screen.style.backgroundImage = 'url("' + src + '")';
    screen.classList.add('fw-has-poster');
  }

  // Backup thumbnail layer directly over the video
  function addOverlay(video, src) {
    if (video.dataset.fwPoster) return;
    video.dataset.fwPoster = '1';

    // Native poster too (helps Safari)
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

    // Bring it back if playback stalls before getting going
    function show() {
      if (video.currentTime < 0.2) img.classList.remove('is-hidden');
    }

    video.addEventListener('playing', hide);
    video.addEventListener('timeupdate', hide);
    video.addEventListener('waiting', show);
    video.addEventListener('emptied', show);
    hide();
  }

  // Autoplay nudge: Squarespace's own play-when-visible trigger doesn't always
  // fire (for example inside Lazy Summaries blocks), so play muted autoplay
  // videos ourselves while they're on screen, and pause them when they leave.
  var visible = new Set();
  var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting) {
        visible.add(video);
        video.dataset.fwUserPaused = '';
        tryPlay(video);
      } else {
        visible.delete(video);
        if (!video.paused) video.pause();
      }
    });
  }, { threshold: 0.25 }) : null;

  function tryPlay(video) {
    if (!video.paused || video.dataset.fwUserPaused) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  function addNudge(video) {
    if (!observer || video.dataset.fwNudge) return;
    if (!video.hasAttribute('autoplay') || !video.closest('.plyr')) return;
    video.dataset.fwNudge = '1';
    video.muted = true;

    // If a visitor pauses it themselves, leave it paused until it scrolls away and back
    var player = video.closest('.plyr');
    var lastClick = 0;
    player.addEventListener('pointerdown', function () { lastClick = Date.now(); });
    player.addEventListener('keydown', function () { lastClick = Date.now(); });
    video.addEventListener('pause', function () {
      if (Date.now() - lastClick < 1000 && visible.has(video)) video.dataset.fwUserPaused = '1';
    });

    observer.observe(video);
  }

  // Keep visible videos going if something else pauses them
  setInterval(function () {
    if (document.hidden) return;
    visible.forEach(function (video) {
      if (!video.isConnected) { visible.delete(video); return; }
      tryPlay(video);
    });
  }, 1000);

  function scan() {
    document.querySelectorAll('video[data-poster], video[poster]').forEach(function (video) {
      var src = posterFor(video);
      if (!src) return;
      addOverlay(video, src);
      styleLoadingScreen(video, src);
    });
    document.querySelectorAll('video[autoplay]').forEach(addNudge);
  }

  // Squarespace renders video blocks after page load, so watch for them
  scan();
  document.addEventListener('DOMContentLoaded', scan);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
