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
  /* his instruction of 2026-12-14: a picture that is shown small never opens large, on any page.
     Small = a picture in a card, or one shown narrower than 420 px (a full-width picture on a phone is not small). */
  var skip = '.nav,.foot,.home-logos,.rv-logos,.rv-logo,.vp,.hx:not(.hx-vp),[data-modes],.flive,.step-pics,.step-thumbs,.about-badge,.person,.card,.noz,a,button,.lightbox';
  var SMALL = 420;
  function shown(img) { var w = img.getBoundingClientRect().width; return w >= SMALL || w >= 0.8 * document.documentElement.clientWidth; }
  function big(img) { return img && img.naturalWidth >= 700 && !img.closest(skip) && shown(img); }
  /* the zoom cursor is set when the pointer comes over a picture, so it is right after a resize and in tabs that were hidden at load */
  document.addEventListener('mouseover', function (e) { var i = e.target; if (i && i.tagName === 'IMG' && !i.closest('.lightbox')) i.classList.toggle('zoomable', !!big(i)); });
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

/* forms. On the real site they are Contact Form 7 forms and send the request to Undet. The demo sends nothing:
   it gives every field a name for screen readers, checks what is filled in and says so. */
(function () {
  function first(f) { return f.tagName === 'SELECT' ? (f.options[0] ? f.options[0].textContent : '') : (f.getAttribute('placeholder') || ''); }
  function clean(t) { return t.replace(/\*\s*$/, '').replace(/\s+/g, ' ').trim(); }
  function fields(form) { return [].slice.call(form.querySelectorAll('input, select, textarea')).filter(function (f) { return f.type !== 'hidden' && f.type !== 'checkbox' && f.type !== 'radio' && f.type !== 'file'; }); }
  function name() {
    document.querySelectorAll('form').forEach(function (form) {
      fields(form).forEach(function (f) {
        if (/\*\s*$/.test(first(f))) f.setAttribute('aria-required', 'true');
        if (f.getAttribute('aria-label') || f.closest('label') || (f.id && document.querySelector('label[for="' + f.id + '"]'))) return;
        var t = clean(first(f)); if (t) f.setAttribute('aria-label', t);
      });
    });
  }
  if (document.readyState !== 'loading') name(); else document.addEventListener('DOMContentLoaded', name);
  function say(form, cls, text) {
    var m = form.querySelector('.form-msg');
    if (!m) { m = document.createElement('p'); m.className = 'form-msg'; form.appendChild(m); }
    m.className = 'form-msg ' + cls; m.setAttribute('role', cls === 'bad' ? 'alert' : 'status'); m.textContent = text;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('form.form[onsubmit] button'); if (!b) return;
    var form = b.closest('form'), bad = [], names = [];
    fields(form).forEach(function (f) {
      var need = f.getAttribute('aria-required') === 'true', v = (f.value || '').trim(), ok = true;
      if (f.tagName === 'SELECT') ok = !need || f.selectedIndex > 0;
      else if (need && !v) ok = false;
      else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ok = false;
      f.classList.toggle('is-bad', !ok);
      if (!ok) { bad.push(f); names.push(clean(first(f)) || 'this field'); }
    });
    var agree = [].slice.call(form.querySelectorAll('input[type=checkbox]')).filter(function (c) { return /privacy policy/i.test((c.closest('label') || form).textContent); })[0];
    if (agree && !agree.checked) { bad.push(agree); names.push('agree to the Privacy Policy'); }
    if (bad.length) { say(form, 'bad', 'Please check: ' + names.join(', ') + '.'); bad[0].focus(); return; }
    say(form, 'ok', 'Thank you. This is a demo, so nothing was sent. On the real site this form sends your request to the Undet team.');
    b.disabled = true;
  });
})();
