/* Vantrex Market intro video controller.
   Plays once per browser session. To preview it again: open the site in a new tab,
   or add ?preloader=1 to any page address. */
(function () {
  var RATE = 1;        // playback speed: 1 = normal, 1.25 = a little faster
  var MAX_MS = 16000;  // safety: the intro never stays longer than this
  var root = document.documentElement, el = document.getElementById('vxi');
  if (!el) return;
  if (!root.classList.contains('vx-intro')) { el.parentNode.removeChild(el); return; }
  try { sessionStorage.setItem('vxIntro', '1'); } catch (e) {}
  var stage = el.querySelector('.vxi__stage'), skip = el.querySelector('.vxi__skip');
  var loaded = document.readyState === 'complete', ended = false, done = false;
  function finish() {
    if (done) return; done = true;
    el.classList.add('is-done'); el.setAttribute('aria-hidden', 'true');
    root.classList.remove('vx-intro');
    try { v.pause(); } catch (e) {}
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1000);
    document.dispatchEvent(new Event('vx:preloaded'));
  }
  function tryFinish() { if (ended && loaded) finish(); }
  var v = document.createElement('video');
  v.className = 'vxi__video'; v.muted = true; v.defaultMuted = true; v.playsInline = true;
  v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true');
  v.disablePictureInPicture = true; v.preload = 'auto'; v.playbackRate = RATE;
  [['media/preloader.webm', 'video/webm; codecs="vp9"'], ['media/preloader.mp4', 'video/mp4']].forEach(function (s) {
    var src = document.createElement('source'); src.src = s[0]; src.type = s[1]; v.appendChild(src);
  });
  v.addEventListener('playing', function () { v.classList.add('is-playing'); });
  v.addEventListener('timeupdate', function () {
    if (v.duration) el.style.setProperty('--pf', (v.currentTime / v.duration).toFixed(3));
  });
  v.addEventListener('ended', function () { ended = true; tryFinish(); });
  v.addEventListener('error', function () { ended = true; setTimeout(finish, 800); }, true);
  stage.appendChild(v);
  var p = v.play();
  if (p && p.catch) p.catch(function () { ended = true; setTimeout(finish, 900); });
  window.addEventListener('load', function () { loaded = true; tryFinish(); });
  skip.addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });
  setTimeout(finish, MAX_MS);
})();
