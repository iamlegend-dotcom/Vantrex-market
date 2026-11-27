/* Vantrex Market: live activity notifications (home page only).
   Shows REAL events only. With no events it shows nothing.
   Backend hook:  vantrexActivity.set([event, ...])  or  vantrexActivity.push(event)
   event = { type: 'deposit' | 'invest' | 'joined', who: 'An investor' (or a first name only if the person agreed),
             place: 'Lagos', plan: 'Growth', amount: 250 (optional), at: ISO date or ms (optional) }
   Send only anonymised events from the server. Test one now from the console:
   vantrexActivity.push({ type: 'invest', who: 'An investor', place: 'Lagos', plan: 'Growth' }, { now: true }) */
(function () {
  'use strict';
  var FIRST_DELAY = 20000, MIN_GAP = 25000, MAX_GAP = 40000, MAX_PER_SESSION = 3, VISIBLE_MS = 7000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var queue = [], shown = 0, timer = null, ANIMS = ['left', 'up', 'pop'], SIDES = ['l', 'r'], n = 0;
  try { shown = +sessionStorage.getItem('vxToasts') || 0; } catch (e) {}
  var ICON = {
    deposit: '<path d="M10 4v9m0 0-3.5-3.5M10 13l3.5-3.5M4.5 16h11"/>',
    invest: '<path d="M4 15V5m0 10h12M7 12l3-3 2 2 4-5"/>',
    joined: '<circle cx="10" cy="7" r="3"/><path d="M4.5 16c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/>'
  };
  function ago(at) {
    var t = at ? new Date(at).getTime() : NaN; if (isNaN(t)) return 'Just now';
    var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' hr ago';
  }
  function text(e) {
    var who = e.who || 'An investor', place = e.place ? ' from ' + e.place : '';
    if (e.type === 'deposit') return who + place + ' just deposited' + (e.amount ? ' $' + Number(e.amount).toLocaleString('en-US') : '');
    if (e.type === 'joined') return who + place + ' just joined Vantrex Market';
    return who + place + ' just started ' + (e.plan ? 'a ' + e.plan : 'an investment') + ' plan';
  }
  function make(e) {
    var t = e.type in ICON ? e.type : 'invest', el = document.createElement('div');
    var side = SIDES[n % 2], anim = ANIMS[n % 3]; n++;
    el.className = 'vx-toast vx-toast--' + side + ' vx-toast--' + anim; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="vx-toast__icon vx-toast__icon--' + t + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[t] + '</svg></span><div class="vx-toast__body"><p class="vx-toast__title"></p><p class="vx-toast__time"></p></div><button type="button" class="vx-toast__close" aria-label="Dismiss notification">&times;</button><span class="vx-toast__bar" aria-hidden="true"></span>';
    el.querySelector('.vx-toast__title').textContent = text(e); el.querySelector('.vx-toast__time').textContent = ago(e.at);
    return el;
  }
  function show(e) {
    var el = make(e); document.body.appendChild(el);
    var gone = false, close = function () { if (gone) return; gone = true; el.classList.add('is-out'); setTimeout(function () { el.remove(); }, 400); };
    el.querySelector('.vx-toast__close').addEventListener('click', close);
    el.querySelector('.vx-toast__bar').style.animationDuration = VISIBLE_MS + 'ms';
    el.querySelector('.vx-toast__bar').addEventListener('animationend', close);
    requestAnimationFrame(function () { el.classList.add('is-in'); });
  }
  function next() {
    clearTimeout(timer);
    var gap = MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP);
    if (shown >= MAX_PER_SESSION) return;
    if (queue.length && !document.hidden) {
      show(queue.shift()); shown++; try { sessionStorage.setItem('vxToasts', String(shown)); } catch (e) {}
    }
    timer = setTimeout(next, gap);
  }
  if (reduce) { window.vantrexActivity = { set: function () {}, push: function () {} }; return; }
  window.vantrexActivity = {
    set: function (l) { queue = (l || []).slice(); },
    push: function (e, o) { if (o && o.now) { show(e); return; } queue.push(e); }
  };
  timer = setTimeout(next, FIRST_DELAY);
})();
