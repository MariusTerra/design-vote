/* demo site: tabs and "show more" on the blog list */
document.addEventListener('click', function (e) {
  var b = e.target.closest('.utab-b');
  if (b) {
    var box = b.closest('.utabs');
    box.querySelectorAll('.utab-b,.utab-p').forEach(function (x) { x.classList.remove('on'); });
    b.classList.add('on');
    document.getElementById(b.dataset.tab).classList.add('on');
  }
  var m = e.target.closest('[data-more]');
  if (m) {
    var hidden = document.querySelectorAll('.post-hidden');
    for (var i = 0; i < Math.min(9, hidden.length); i++) hidden[i].classList.remove('post-hidden');
    if (hidden.length <= 9) m.style.display = 'none';
  }
});

/* screenshots open large: the pictures are the proof, so a visitor must be able to read them */
(function () {
  var skip = '.nav,.foot,.home-logos,.rv-logos,.rv-logo,.vp,.hx:not(.hx-vp),[data-modes],.flive,.step-pics,.step-thumbs,.about-badge,.person,a,button,.lightbox';
  function big(img) { return img && img.naturalWidth >= 700 && !img.closest(skip); }
  function mark() { document.querySelectorAll('main img, section img, header img').forEach(function (i) { if (i.complete ? big(i) : false) i.classList.add('zoomable'); else if (!i.complete) i.addEventListener('load', function () { if (big(i)) i.classList.add('zoomable'); }); }); }
  if (document.readyState !== 'loading') mark(); else document.addEventListener('DOMContentLoaded', mark);
  function close() { var l = document.querySelector('.lightbox'); if (l) l.remove(); }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.lightbox')) { close(); return; }
    var v = e.target.closest('[data-yt]');          /* a video of UNDET's YouTube channel: nothing is loaded from YouTube before this click */
    if (v) {
      e.preventDefault();
      var b = document.createElement('div'); b.className = 'lightbox'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Video, click outside to close');
      b.innerHTML = '<div class="lb-video"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.getAttribute('data-yt')) + '?autoplay=1&rel=0" title="Undet video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
      document.body.appendChild(b); return;
    }
    var img = e.target.closest('img');
    if (!big(img)) return;
    var sibs = img.parentElement.querySelectorAll(':scope > img'), top = img, best = -1;      /* a card with several frames: the one on show */
    sibs.forEach(function (x) { var o = parseFloat(getComputedStyle(x).opacity); if (o > best) { best = o; top = x; } });
    var l = document.createElement('div'); l.className = 'lightbox'; l.setAttribute('role', 'dialog'); l.setAttribute('aria-label', 'Picture, click to close');
    var c = document.createElement('img'); c.src = top.currentSrc || top.src; c.alt = top.alt || '';
    l.appendChild(c); document.body.appendChild(l);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
