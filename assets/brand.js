/* UNDET brand layer: motion and interaction. Everything here is an extra: without this script every page is complete and readable.
   Motion idea: scan, then draw. Pictures appear behind a laser line, content rises once, numbers count up, the cursor is a CAD crosshair. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || doc).querySelectorAll(s)); }
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var hasIO = 'IntersectionObserver' in window;
  function seen(el, fn, opt) {
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, opt || { threshold: 0.2 });
    io.observe(el);
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  /* the original design of 2026-11-30 has no brand layer: only the switcher is added */
  var OLD = root.getAttribute('data-design') === 'old';
  if (OLD) { switcher(); return; }

  /* buttons that already end with an arrow do not get a second one */
  $$('.btn-primary,.btn-orange').forEach(function (b) {
    if (/[←-⇿]\s*$/.test(b.textContent)) b.classList.add('no-chev');
  });

  /* the scroll line under the menu */
  var nav = $('.nav');
  if (nav) {
    var tick = false;
    var setScroll = function () {
      tick = false;
      var h = root.scrollHeight - window.innerHeight;
      nav.style.setProperty('--scroll', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(setScroll); } }, { passive: true });
    setScroll();
  }

  if (!calm && hasIO) root.classList.add('anim');

  /* content rises once when it comes into view; what is on screen at load stays as it is */
  if (!calm && hasIO) {
    var rise = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    var mark = function (el, delay) {
      if (!el || el.hasAttribute('data-rise') || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.setAttribute('data-rise', '');
      if (delay) el.style.setProperty('--d', Math.min(delay, 420) + 'ms');
      rise.observe(el);
    };
    $$('section, .us').forEach(function (sec) {
      if (sec.tagName === 'HEADER') return;
      var wrap = $('.wrap, .us-in', sec);
      if (!wrap) return;
      [].slice.call(wrap.children).forEach(function (k) {
        if (k.matches('.grid,.proof,.ba,.step-list,.rv-all')) [].slice.call(k.children).forEach(function (c, i) { mark(c, i * 80); });
        else if (k.matches('.center') && !k.matches('.card')) [].slice.call(k.children).forEach(function (c, i) { mark(c, i * 60); });
        else mark(k, 0);
      });
    });
    /* safety: if something is still hidden after a while (for example after a jump to an anchor), show it */
    window.addEventListener('load', function () {
      setTimeout(function () {
        $$('[data-rise]:not(.is-in)').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
      }, 1200);
    });
  }

  /* the scan: the main picture of a page appears behind a laser line */
  $$('.hero-img').forEach(function (box) {
    var img = $('img', box);
    if (!img) return;
    box.setAttribute('data-scan', '');
    var line = doc.createElement('span');
    line.className = 'scan-line';
    box.appendChild(line);
    var go = function () { box.classList.add('is-scan'); };
    if (calm || !hasIO) { go(); return; }
    var ready = function () { seen(box, go, { threshold: 0.25 }); };
    if (img.complete) ready(); else { img.addEventListener('load', ready); img.addEventListener('error', go); }
    setTimeout(go, 2500);
  });

  /* CAD crosshair inside viewports */
  if (canHover) {
    $$('.hero-img, .vp-stage, .step-pics').forEach(function (box) {
      box.classList.add('has-xh');
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      var x = doc.createElement('i'), y = doc.createElement('i'), b = doc.createElement('i');
      x.className = 'xh x'; y.className = 'xh y'; b.className = 'xh b';
      box.appendChild(x); box.appendChild(y); box.appendChild(b);
      box.addEventListener('pointermove', function (e) {
        var r = box.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        x.style.top = py + 'px'; y.style.left = px + 'px'; b.style.left = px + 'px'; b.style.top = py + 'px';
      });
    });
  }

  /* numbers count up once */
  if (!calm) {
    $$('.proof b').forEach(function (el) {
      var m = /^([^\dA-Za-z]*)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(el.textContent.trim());
      if (!m) return;
      var raw = m[2], val = parseFloat(raw.replace(/,/g, ''));
      if (!isFinite(val) || (/^\d{4}$/.test(raw) && val > 1900 && val < 2100)) return;
      var dec = (raw.split('.')[1] || '').length, comma = raw.indexOf(',') >= 0, final = el.textContent;
      var fmt = function (v) {
        var s = dec ? v.toFixed(dec) : String(Math.round(v));
        if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return m[1] + s + m[3];
      };
      seen(el, function () {
        var t0 = null, dur = 1100;
        var step = function (t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          el.textContent = p < 1 ? fmt(val * ease(p)) : final;
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = fmt(0);
        requestAnimationFrame(step);
      }, { threshold: 0.6 });
    });
    /* bars of the price example grow from zero */
    $$('.bars .bar-row i').forEach(function (bar) {
      if (bar.closest('.calc')) return;
      var w = bar.style.width;
      if (!w) return;
      bar.style.width = '0';
      seen(bar.closest('.bars'), function () { setTimeout(function () { bar.style.width = w; }, 150); }, { threshold: 0.5 });
    });
  }

  /* home: the viewport shows one result at a time; the word in the headline follows it */
  $$('[data-views]').forEach(function (vp) {
    var tabs = $$('.vp-tabs button', vp), imgs = $$('.vp-stage img', vp), stage = $('.vp-stage', vp);
    var bar = $('.vp-bar b', vp), cap = $('.vp-cap', vp), rot = $('.rot[data-rot]');
    var cur = 0, timer = null, typing = null, auto = !calm, T = 5500;
    vp.style.setProperty('--vp-time', T + 'ms');
    function type(word) {
      if (!rot) return;
      clearInterval(typing);
      if (calm) { rot.textContent = word; return; }
      var n = 0;
      rot.textContent = '';
      typing = setInterval(function () {
        n += 1;
        rot.textContent = word.slice(0, n);
        if (n >= word.length) clearInterval(typing);
      }, 34);
    }
    function show(i, first) {
      var prev = cur;
      cur = (i + tabs.length) % tabs.length;
      var t = tabs[cur];
      vp.classList.toggle('is-all', t.hasAttribute('data-all'));
      tabs.forEach(function (b, k) {
        b.classList.toggle('is-on', k === cur);
        b.classList.remove('is-run');
        b.setAttribute('aria-selected', k === cur ? 'true' : 'false');
      });
      imgs.forEach(function (im, k) { im.classList.remove('is-in'); im.classList.toggle('is-on', k === (first ? cur : prev)); });
      if (!first) {
        void stage.offsetWidth;
        imgs[cur].classList.add('is-in');
        stage.classList.remove('is-sweep'); void stage.offsetWidth; stage.classList.add('is-sweep');
        setTimeout(function () { imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === cur); im.classList.remove('is-in'); }); }, 920);
      }
      if (bar) bar.textContent = t.getAttribute('data-title');
      if (cap) cap.innerHTML = '<b>' + t.getAttribute('data-title') + '</b><span>' + t.getAttribute('data-text') + '</span><a href="' + t.getAttribute('data-href') + '">' + t.getAttribute('data-link') + ' →</a>';
      if (!first) type(t.getAttribute('data-word'));
      if (auto && timer) { void t.offsetWidth; t.classList.add('is-run'); }
    }
    function play() {
      stop();
      if (!auto) return;
      timer = setInterval(function () { show(cur + 1); }, T);
      tabs[cur].classList.add('is-run');
    }
    function stop() { clearInterval(timer); timer = null; tabs.forEach(function (b) { b.classList.remove('is-run'); }); }
    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () { auto = false; stop(); show(k); });
    });
    vp.addEventListener('mouseenter', stop);
    vp.addEventListener('mouseleave', play);
    vp.addEventListener('focusin', stop);
    show(0, true);
    if (rot) { rot.classList.add('is-live'); rot.textContent = tabs[0].getAttribute('data-word'); }
    if (hasIO) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else stop(); }); }, { threshold: 0.35 }).observe(vp);
    } else play();
  });

  /* colour modes: drag the line to compare RGB with another real view of the same point cloud */
  $$('[data-modes]').forEach(function (mv) {
    var stage = $('.mv-stage', mv), top = $('.mv-top img', mv), handle = $('.mv-handle', mv);
    var tagR = $('.mv-tag.r', mv), note = $('.mv-note', mv), btns = $$('.mv-modes button', mv), touched = false, pos = 50;
    function set(p) {
      pos = Math.max(3, Math.min(97, p));
      stage.style.setProperty('--pos', pos + '%');
      handle.setAttribute('aria-valuenow', Math.round(pos));
    }
    function fromEvent(e) { var r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    var drag = false;
    stage.addEventListener('pointerdown', function (e) { drag = true; touched = true; stage.setPointerCapture(e.pointerId); fromEvent(e); });
    stage.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    stage.addEventListener('pointerup', function () { drag = false; });
    stage.addEventListener('pointercancel', function () { drag = false; });
    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { touched = true; set(pos - 4); e.preventDefault(); }
      if (e.key === 'ArrowRight') { touched = true; set(pos + 4); e.preventDefault(); }
    });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        top.src = b.getAttribute('data-src');
        tagR.textContent = b.textContent;
        note.innerHTML = '<b>' + b.getAttribute('data-name') + '.</b> ' + b.getAttribute('data-note');
        touched = true;
      });
    });
    btns.forEach(function (b) { var im = new Image(); im.src = b.getAttribute('data-src'); });
    set(50);
    if (!calm) {
      seen(stage, function () {      /* one slow sweep shows that the line can be moved */
        var t0 = null, keys = [50, 20, 72, 50], dur = 2600;
        var step = function (t) {
          if (touched) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur), seg = Math.min(2, Math.floor(p * 3)), f = p * 3 - seg;
          f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
          set(keys[seg] + (keys[seg + 1] - keys[seg]) * f);
          if (p < 1) requestAnimationFrame(step);
        };
        setTimeout(function () { requestAnimationFrame(step); }, 500);
      }, { threshold: 0.55 });
    }
  });
  /* ---------- round 2: one home hero per design ---------- */
  function press(list, on) { list.forEach(function (x) { x.setAttribute('aria-pressed', x === on ? 'true' : 'false'); }); }

  /* the clipping box at four scales: renders change like a zoom */
  $$('[data-scale]').forEach(function (box) {
    var btns = $$('.sc-steps button', box), imgs = $$('.sc-bg img', box), cap = $('.sc-cap', box), cur = 0, timer = null, auto = !calm, T = 5000;
    box.style.setProperty('--sc-time', T + 'ms');
    function show(i) {
      cur = (i + btns.length) % btns.length;
      var b = btns[cur];
      press(btns, b);
      btns.forEach(function (x) { x.classList.remove('is-run'); });
      imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === cur); });
      cap.innerHTML = '<b></b> <span></span>';
      cap.firstChild.textContent = b.getAttribute('data-t');
      cap.lastChild.textContent = b.getAttribute('data-s');
      if (auto && timer) { void b.offsetWidth; b.classList.add('is-run'); }
    }
    function stop() { clearInterval(timer); timer = null; btns.forEach(function (b) { b.classList.remove('is-run'); }); }
    function play() { stop(); if (!auto) return; timer = setInterval(function () { show(cur + 1); }, T); btns[cur].classList.add('is-run'); }
    btns.forEach(function (b, k) { b.addEventListener('click', function () { auto = false; stop(); show(k); }); });
    imgs.forEach(function (im) { im.loading = 'eager'; });
    if (hasIO) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else stop(); }); }, { threshold: 0.3 }).observe(box);
    else play();
  });

  /* the night render: the pointer lights the city like a scanner; without a pointer the light moves by itself */
  $$('[data-torch]').forEach(function (box) {
    var lit = $('.tc-lit', box), bg = $('.tc-bg', box), wide = window.matchMedia('(min-width: 901px)');
    var live = false, raf = 0, t0 = null, back = null;
    function put(x, y) { lit.style.setProperty('--tx', Math.round(x) + 'px'); lit.style.setProperty('--ty', Math.round(y) + 'px'); }
    function idle(t) {
      if (live) return;
      if (t0 === null) t0 = t;
      var r = bg.getBoundingClientRect(), s = (t - t0) / 1000, lo = wide.matches ? 0.58 : 0.2;
      put(r.width * (lo + (0.95 - lo) * (0.5 + 0.5 * Math.sin(s * 0.55))), r.height * (0.48 + 0.3 * Math.sin(s * 0.83 + 1)));
      raf = requestAnimationFrame(idle);
    }
    function start() { cancelAnimationFrame(raf); if (calm) return; live = false; raf = requestAnimationFrame(idle); }
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      live = true;
      clearTimeout(back);
      var r = bg.getBoundingClientRect(), x = e.clientX - r.left;
      if (wide.matches) x = Math.max(x, r.width * 0.56);
      put(x, e.clientY - r.top);
    });
    box.addEventListener('pointerleave', function () { clearTimeout(back); back = setTimeout(start, 1500); });
    if (hasIO) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else { cancelAnimationFrame(raf); live = true; } }); }, { threshold: 0.05 }).observe(box);
    else start();
  });

  /* the scheme: choose the software, see the result and the way to the trial */
  $$('[data-flow]').forEach(function (fl) {
    var btns = $$('.fl-pick button', fl), res = $$('.fl-res li', fl), name = $('[data-o=name]', fl), text = $('[data-o=text]', fl), more = $('[data-o=more]', fl);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        press(btns, b);
        res.forEach(function (li) { li.classList.toggle('is-on', li.getAttribute('data-r') === b.getAttribute('data-r')); });
        name.textContent = b.getAttribute('data-name');
        text.textContent = b.getAttribute('data-text');
        more.setAttribute('href', b.getAttribute('data-href'));
      });
    });
  });

  /* the quick calculator: the same formula and the same prices as the full calculators on the product pages */
  $$('[data-quick]').forEach(function (qc) {
    var WEEKS = 46, prod = $$('.qc-prod button', qc), gain = $$('.qc-gain button', qc), inp = {}, out = {};
    $$('[data-i]', qc).forEach(function (i) { inp[i.getAttribute('data-i')] = i; });
    $$('[data-o]', qc).forEach(function (o) { out[o.getAttribute('data-o')] = o; });
    function on(list) { return list.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || list[0]; }
    function eur(v) { return '€' + Math.round(v).toLocaleString('en-US'); }
    function update() {
      var p = on(prod), max = +p.getAttribute('data-max') || 25;
      inp.n.max = max;
      if (+inp.n.value > max) inp.n.value = max;
      var n = +inp.n.value, h = +inp.h.value, r = +inp.r.value, g = +on(gain).getAttribute('data-g') / 100;
      var tiers = (p.getAttribute('data-tiers') || '').split(',').filter(Boolean).map(Number), price = +p.getAttribute('data-price'), extra = +p.getAttribute('data-extra') || price;
      var lic = !tiers.length ? n * price : n <= tiers.length ? tiers[n - 1] : tiers[tiers.length - 1] + (n - tiers.length) * extra;
      var saved = n * h * WEEKS * g / (1 + g), net = saved * r - lic;
      out.n.textContent = n + (n === 1 ? ' person' : ' people');
      out.h.textContent = h + ' h';
      out.r.textContent = '€' + r;
      out.hours.textContent = Math.round(saved).toLocaleString('en-US') + ' h';
      out.net.textContent = net >= 0 ? eur(net) : '−' + eur(-net);
      out.net.classList.toggle('is-neg', net < 0);
      out.netl.textContent = net >= 0 ? 'net gain per year, after the ' + p.getAttribute('data-name') + ' licence (' + eur(lic) + ')' : 'with these numbers the licence (' + eur(lic) + ') does not pay back';
      out.full.setAttribute('href', p.getAttribute('data-href'));
    }
    [prod, gain].forEach(function (list) { list.forEach(function (b) { b.addEventListener('click', function () { press(list, b); update(); }); }); });
    Object.keys(inp).forEach(function (k) { inp[k].addEventListener('input', update); });
    update();
  });

  /* four field photos: one for each kind of scanner */
  $$('.sr[data-src]').forEach(function (sr) {
    var btns = $$('.sr-grid button', sr), cap = $('.sr-cap', sr);
    function pick(b) {
      press(btns, b);
      cap.innerHTML = '<b></b><span></span>';
      cap.firstChild.textContent = b.getAttribute('data-t');
      cap.lastChild.textContent = b.getAttribute('data-s');
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { pick(b); });
      if (canHover) b.addEventListener('mouseenter', function () { pick(b); });
    });
  });

  /* ---------- round 3: five more home heroes ---------- */
  /* the price picker: the public prices of the online store */
  $$('.pp[data-price]').forEach(function (pp) {
    var prod = $$('.pp-prod button', pp), term = $$('.pp-term button', pp), o = {};
    $$('[data-o]', pp).forEach(function (el) { o[el.getAttribute('data-o')] = el; });
    function on(list) { return list.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || list[0]; }
    function eur(v) { return '€' + Math.round(v).toLocaleString('en-US'); }
    function update() {
      var p = on(prod), month = term[0];
      month.disabled = !p.getAttribute('data-m');
      month.title = month.disabled ? 'Sold for 1 year or 3 years' : '';
      if (month.disabled && on(term) === month) press(term, term[1]);
      var t = on(term).getAttribute('data-term'), v = +p.getAttribute('data-' + t);
      o.kind.textContent = p.getAttribute('data-kind');
      o.amt.textContent = eur(v);
      o.per.textContent = t === 'm' ? 'per user per month, excluding VAT' : t === 'y' ? 'per user per year, excluding VAT' : 'per user for 3 years, excluding VAT · ' + eur(v / 3) + ' per year';
      o.note.textContent = p.getAttribute('data-note');
      o.more.setAttribute('href', p.getAttribute('data-href'));
    }
    [prod, term].forEach(function (list) { list.forEach(function (b) { b.addEventListener('click', function () { if (b.disabled) return; press(list, b); update(); }); }); });
    update();
  });

  /* where are you today: four situations, one answer each */
  $$('[data-who]').forEach(function (box) {
    var btns = $$('.wh-pick button', box), panels = $$('.wh-p', box);
    btns.forEach(function (b, k) {
      b.addEventListener('click', function () { press(btns, b); panels.forEach(function (p, i) { p.classList.toggle('is-on', i === k); }); });
    });
  });

  /* two doors: the one you point at opens wider */
  $$('[data-doors]').forEach(function (dr) {
    var doors = $$('.dr-d', dr);
    doors.forEach(function (d) {
      var open = function () { doors.forEach(function (x) { x.classList.toggle('is-on', x === d); }); };
      d.addEventListener('mouseenter', open);
      d.addEventListener('focusin', open);
      d.addEventListener('click', open);
    });
  });

  /* proof: choose a claim, read who says it */
  $$('[data-proof]').forEach(function (box) {
    var btns = $$('.pf-pick button', box), q = $('[data-o=q]', box), by = $('[data-o=by]', box), more = $('[data-o=more]', box), timer = null, auto = !calm, cur = 0;
    function show(k) {
      cur = (k + btns.length) % btns.length;
      var b = btns[cur];
      press(btns, b);
      q.textContent = '“' + b.getAttribute('data-q') + '”';
      by.textContent = b.getAttribute('data-by');
      more.setAttribute('href', b.getAttribute('data-href'));
    }
    btns.forEach(function (b, k) { b.addEventListener('click', function () { auto = false; clearInterval(timer); show(k); }); });
    box.addEventListener('mouseenter', function () { clearInterval(timer); });
    if (auto && hasIO) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { clearInterval(timer); if (e.isIntersecting && auto) timer = setInterval(function () { show(cur + 1); }, 6500); });
      }, { threshold: 0.3 }).observe(box);
    }
  });

  /* the product tour: four steps of a real project, then the trial */
  $$('[data-tour]').forEach(function (box) {
    var btns = $$('.tr-steps button', box), pics = $$('.tr-pics img', box), count = $('[data-o=count]', box), prog = $('.tr-prog i', box);
    var prev = $('[data-go="-1"]', box), next = $('[data-go="1"]', box), cur = 0, n = btns.length;
    function show(k) {
      cur = Math.max(0, Math.min(n - 1, k));
      press(btns, btns[cur]);
      pics.forEach(function (im, i) { im.classList.toggle('is-on', i === cur); });
      count.textContent = (cur + 1) + ' / ' + n;
      prog.style.width = ((cur + 1) / n * 100) + '%';
      prev.disabled = cur === 0;
      next.textContent = cur === n - 1 ? 'Try it on your own data →' : 'Next step →';
    }
    btns.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { if (cur === n - 1) location.href = 'register-for-undet-free-trial.html'; else show(cur + 1); });
    pics.forEach(function (im) { im.loading = 'eager'; });
    show(0);
  });

  /* the trial stays one click away: a small offer appears after the first screen */
  /* not on the page of Undet AI: that service has no trial, so the offer would promise something else there;
     not in the editor views: there it covers the buttons of the list */
  if (!/register-for-undet-free-trial|undet-ai|admin-/.test(location.pathname) && $('.nav')) {
    var dock = doc.createElement('div'), shut = false;
    dock.className = 'dock';
    dock.setAttribute('role', 'complementary');
    dock.setAttribute('aria-label', 'Free trial');
    dock.innerHTML = '<span><b>Your own point cloud. </b>15 days free.</span><a href="register-for-undet-free-trial.html">Start free trial</a><button type="button" aria-label="Close">×</button>';
    doc.body.appendChild(dock);
    try { shut = sessionStorage.getItem('undet-dock') === '0'; } catch (e) {}
    $('button', dock).addEventListener('click', function () { shut = true; dock.classList.remove('is-on'); try { sessionStorage.setItem('undet-dock', '0'); } catch (e) {} });
    var place = function () {
      var y = window.scrollY, h = root.scrollHeight - window.innerHeight;
      dock.classList.toggle('is-on', !shut && y > 640 && y < h - 380);
    };
    window.addEventListener('scroll', place, { passive: true });
    place();
  }

  switcher();

  /* the design switcher for the vote: fifteen directions and the original, over the same pages */
  function switcher() {
    /* Field is the final design (team decision of 2026-12-11), so there is nothing to switch; the other looks still open by a direct link (#design-<key>) */
    var LIST = [['flow', '1', 'Field']];
    if (LIST.length < 2) return;
    var bar = doc.createElement('div'), cur = root.getAttribute('data-design') || 'view';
    bar.className = 'dsw';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Design direction');
    var html = '<span>Design</span>';
    LIST.forEach(function (d) { html += '<button type="button" data-d="' + d[0] + '" title="' + d[2] + '" aria-pressed="' + (d[0] === cur) + '">' + d[1] + '</button>'; });
    bar.innerHTML = html + '<em></em>';
    doc.body.appendChild(bar);
    var em = bar.querySelector('em');
    function label(k) { var d = LIST.filter(function (x) { return x[0] === k; })[0]; return d ? d[2] : (window.undetDesigns && window.undetDesigns[k] ? k : ''); }
    function apply(k) {
      var was = cur;
      if (!label(k) || k === was) return;
      cur = k;
      try { localStorage.setItem('undet-design2', k); } catch (e) {}
      if (/#design-/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
      if (k === 'old' || was === 'old') { location.reload(); return; }   /* the original has other style sheets */
      if (window.undetSet) window.undetSet(k);
      [].slice.call(bar.querySelectorAll('button[data-d]')).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-d') === k ? 'true' : 'false'); });
      em.textContent = label(k);
      window.dispatchEvent(new Event('resize'));
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) apply(b.getAttribute('data-d')); });
    em.textContent = label(cur);
    window.undetDesign = apply;
    /* the vote is about the look: every design opens with the same first block; this button shows the design's own one */
    var mode = doc.createElement('button');
    mode.type = 'button';
    mode.className = 'dsw-m';
    mode.title = 'Same first block in every design, or each design with its own';
    function paint() { var own = window.undetOwn ? window.undetOwn() : true; mode.textContent = own ? 'Own block' : 'Same block'; }
    mode.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!window.undetOwn) return;
      window.undetOwn(!window.undetOwn());
      if (cur !== 'old' && window.undetSet) window.undetSet(cur);
      paint();
      window.dispatchEvent(new Event('resize'));
    });
    bar.appendChild(mode);
    paint();
  }
})();
