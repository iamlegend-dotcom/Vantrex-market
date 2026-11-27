/* Vantrex Market: testimonials.
   Add ONLY real reviews from real account holders who gave you written permission.
   The section stays hidden while REVIEWS is empty. */
(function () {
  var REVIEWS = [
    // { name: "First L.", detail: "Growth plan, Nigeria", text: "The real quote, in their words.", date: "October 2026" }
  ];
  var sec = document.querySelector('[data-testimonials]');
  if (!sec || !REVIEWS.length) return;
  var track = sec.querySelector('[data-tm-track]');
  REVIEWS.forEach(function (r) {
    var card = document.createElement('figure'); card.className = 'tm__card';
    var q = document.createElement('blockquote'); q.textContent = r.text;
    var who = document.createElement('figcaption'); who.className = 'tm__who';
    var av = document.createElement('span'); av.className = 'tm__av'; av.setAttribute('aria-hidden', 'true');
    av.textContent = r.name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    var box = document.createElement('span');
    var n = document.createElement('span'); n.className = 'tm__name'; n.textContent = r.name;
    var m = document.createElement('span'); m.className = 'tm__meta'; m.textContent = [r.detail, r.date].filter(Boolean).join(' · ');
    box.appendChild(n); box.appendChild(m); who.appendChild(av); who.appendChild(box);
    card.appendChild(q); card.appendChild(who); track.appendChild(card);
  });
  function go(d) { track.scrollBy({ left: d * Math.max(track.clientWidth * 0.8, 280), behavior: 'smooth' }); }
  sec.querySelector('[data-tm-prev]').addEventListener('click', function () { go(-1); });
  sec.querySelector('[data-tm-next]').addEventListener('click', function () { go(1); });
  sec.hidden = false;
})();
