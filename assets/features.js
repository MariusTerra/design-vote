/* Undet demo: picture per step, rotating reviews, review form with approval, one list of download links.
   Nothing leaves the browser: what a visitor adds in the demo is kept in localStorage only. */
(function () {
  'use strict';
  var D = window.UNDET_DATA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load(k) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function save(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function whenSeen(box, on, off) {
    if (!('IntersectionObserver' in window)) { on(); return; }
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) on(); else off(); }, { threshold: 0.3 }).observe(box);
  }

  /* ---------- 1. steps: each step has one or more pictures; the open step shows them in turn ---------- */
  $$('[data-steps]').forEach(function (box) {
    var cards = $$('.step', box), imgs = $$('.step-pics img', box), tbox = $('.step-thumbs', box), cap = $('.step-cap', box), vis = $('.step-vis', box);
    var step = 0, pic = 0, timer = null, stopped = calm;
    function pics(n) { return imgs.filter(function (im) { return +im.getAttribute('data-s') === n; }); }
    function show(n, p) {
      step = (n + cards.length) % cards.length;
      var list = pics(step);
      pic = list.length ? (p + list.length) % list.length : 0;
      cards.forEach(function (c, k) { c.classList.toggle('is-on', k === step); c.setAttribute('aria-pressed', k === step ? 'true' : 'false'); });
      imgs.forEach(function (im) { im.classList.toggle('is-on', im === list[pic]); });
      if (cap) {
        $('.ico', cap).textContent = step + 1;
        $('b', cap).textContent = $('.step-t b', cards[step]).textContent;
        var count = $('i', cap);
        if (count) count.textContent = list.length > 1 ? (pic + 1) + ' / ' + list.length : '';
      }
      if (tbox) tbox.innerHTML = list.length > 1 ? list.map(function (im, k) {
        return '<button type="button" class="' + (k === pic ? 'is-on' : '') + '" data-pic="' + k + '" aria-label="Picture ' + (k + 1) + '"><img src="' + im.getAttribute('src') + '" alt=""></button>';
      }).join('') : '';
    }
    function next() { if (pic + 1 < pics(step).length) show(step, pic + 1); else show(step + 1, 0); }
    function stop() { clearInterval(timer); }
    function play() {
      stop();
      if (stopped || !vis || getComputedStyle(vis).display === 'none') return;
      timer = setInterval(next, 4000);
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pic]'), b = e.target.closest('[data-step]');
      if (t) { stopped = true; stop(); show(step, +t.getAttribute('data-pic')); return; }
      if (b) { stopped = true; stop(); show(+b.getAttribute('data-step'), 0); }
    });
    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', play);
    show(0, 0);
    whenSeen(box, play, stop);
  });

  /* the "tell me" button of a version that is not out yet: the demo sends nothing */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.notify button');
    if (!b) return;
    var i = b.closest('form').querySelector('input[type=email]');
    if (i && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((i.value || '').trim())) { i.classList.add('is-bad'); i.focus(); return; }
    if (i) i.classList.remove('is-bad');
    b.textContent = 'Demo: nothing is sent'; b.disabled = true;
  });

  /* ---------- 2. reviews ---------- */
  var RK = 'undet-demo-reviews';
  var pname = {};
  (D.reviewProducts || []).forEach(function (p) { pname[p[0]] = p[1]; });
  function isPending(r) { return r.status === 'pending'; }
  function isApproved(r) { return r.status === 'approved'; }
  function logoImg(r) { return r.logo ? '<img class="rv-logo" src="' + esc(r.logo) + '" alt="' + esc(r.company) + ' logo">' : ''; }
  var mine = load(RK) || [];

  function carousel(box) {
    var track = $('.rv-track', box), dots = $('.rv-dots', box), timer = null, page = 0, GAP = 22;
    function cards() { return $$('.rv-card', track); }
    function per() { var c = cards(); return c.length ? Math.max(1, Math.round((track.clientWidth + GAP) / (c[0].offsetWidth + GAP))) : 1; }
    function pages() { return Math.max(1, Math.ceil(cards().length / per())); }
    function draw() {
      var n = pages(), h = '';
      for (var i = 0; i < n; i++) h += '<i' + (i === page ? ' class="is-on"' : '') + '></i>';
      dots.innerHTML = n > 1 ? h : '';
    }
    function go(p) {
      var n = pages(), c = cards();
      if (!c.length) return;
      page = (p + n) % n;
      var first = c[Math.min(page * per(), c.length - 1)];
      track.scrollTo({ left: first.offsetLeft - c[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
      draw();
    }
    function stop() { clearInterval(timer); }
    function play() { stop(); if (!calm && pages() > 1) timer = setInterval(function () { go(page + 1); }, 6000); }
    $('.rv-prev', box).addEventListener('click', function () { go(page - 1); play(); });
    $('.rv-next', box).addEventListener('click', function () { go(page + 1); play(); });
    var t;
    track.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var c = cards();
        if (!c.length) return;
        var end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
        page = end ? pages() - 1 : Math.min(pages() - 1, Math.round(track.scrollLeft / ((c[0].offsetWidth + GAP) * per())));
        draw();
      }, 140);
    }, { passive: true });
    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', play);
    box.addEventListener('focusin', stop);
    box.addEventListener('focusout', play);
    box.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('resize', draw);
    draw();
    whenSeen(box, play, stop);
  }

  $$('[data-rv]').forEach(function (box) {
    var track = $('.rv-track', box), prod = box.dataset.product;
    mine.filter(function (r) { return isApproved(r) && (!prod || r.product === prod); }).forEach(function (r) {
      track.insertAdjacentHTML('afterbegin', '<article class="card rv-card"><span class="rv-new">New · approved in this demo</span><div class="quote-head">' + esc(r.head) +
        '</div><div class="quote">“' + esc(r.text) + '”</div><div class="quote-by">' + logoImg(r) + '<span>' + esc(r.name + ', ' + r.company) + '</span></div></article>');
    });
    carousel(box);
  });

  /* the page with all reviews */
  var all = $('[data-rv-all]');
  if (all) {
    var PAGE = 12, shown = PAGE, filter = '';
    mine.filter(isApproved).forEach(function (r) {
      all.insertAdjacentHTML('afterbegin', '<article class="card rv-item" id="review-d' + r.id + '" data-p="' + esc(r.product) + '"><span class="rv-new">New · approved in this demo</span><div class="quote-head">' +
        esc(r.head) + '</div><div class="quote"><p>' + esc(r.text).replace(/\n+/g, '</p><p>') + '</p></div><div class="quote-by">' + logoImg(r) + '<div><b>' + esc(r.name + ', ' + r.company) + '</b><span>' + esc(pname[r.product] || '') + '</span></div></div></article>');
    });
    var items = $$('.rv-item', all), more = $('[data-rv-more]'), chips = $('[data-rv-filter]');
    items.forEach(function (it) {          /* a long review shows nine lines first */
      var q = $('.quote', it);
      q.classList.add('is-short');
      if (q.scrollHeight > q.clientHeight + 6) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'rv-toggle'; b.textContent = 'Read more';
        b.addEventListener('click', function () { b.textContent = q.classList.toggle('is-short') ? 'Read more' : 'Show less'; });
        q.insertAdjacentElement('afterend', b);
      } else q.classList.remove('is-short');
    });
    var apply = function () {
      var n = 0;
      items.forEach(function (it) {
        var ok = !filter || it.dataset.p === filter;
        it.hidden = !(ok && n < shown);
        if (ok) n++;
      });
      if (more) more.hidden = n <= shown;
    };
    chips.addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (!c) return;
      $$('.chip', chips).forEach(function (x) { x.classList.toggle('is-on', x === c); });
      filter = c.dataset.f; shown = PAGE; apply();
    });
    if (more) more.addEventListener('click', function () { shown += PAGE; apply(); });
    var hit = function () {
      var id = location.hash.slice(1), it = id && document.getElementById(id);
      if (!it || !it.classList.contains('rv-item')) return;
      filter = '';
      $$('.chip', chips).forEach(function (x) { x.classList.toggle('is-on', !x.dataset.f); });
      shown = Math.max(shown, items.indexOf(it) + 1);
      apply();
      var b = $('.rv-toggle', it);
      if (b && $('.quote', it).classList.contains('is-short')) b.click();
      $$('.rv-item.is-hit', all).forEach(function (x) { x.classList.remove('is-hit'); });
      it.classList.add('is-hit');
      it.scrollIntoView({ block: 'center' });
    };
    apply(); hit();
    window.addEventListener('hashchange', hit);

    /* the form: a new review waits for approval */
    var form = $('[data-rv-form]'), thanks = $('[data-rv-thanks]'), mineBox = $('[data-rv-mine]'), cnt = $('[data-rv-count]');
    var drawMine = function () {
      var w = (load(RK) || []).filter(isPending);
      mineBox.innerHTML = w.length ? '<p class="demo-note rv-mine">Demo: ' + w.length + (w.length === 1 ? ' review is' : ' reviews are') +
        ' waiting for approval. <a href="admin-reviews.html">Open the approval view →</a></p>' : '';
    };
    if (form) {
      var F = form.elements;
      F.text.addEventListener('input', function () { cnt.textContent = F.text.value.length.toLocaleString('en-US') + ' / 1,500'; });
      var logoData = '', prev = $('[data-rv-logo]', form);
      var logoErr = function (msg) { var er = $('.form-err', form); er.textContent = msg; er.hidden = false; };
      var clearLogo = function () { F.logo.value = ''; logoData = ''; prev.hidden = true; };
      F.logo.addEventListener('change', function () {
        var f = F.logo.files && F.logo.files[0];
        $('.form-err', form).hidden = true;
        if (!f) { clearLogo(); return; }
        if (['image/png', 'image/jpeg', 'image/webp'].indexOf(f.type) < 0) { clearLogo(); logoErr('Please use a PNG, JPG or WebP picture for the logo.'); return; }
        if (f.size > 2097152) { clearLogo(); logoErr('The logo file is too large.'); return; }
        var img = new Image();
        img.onload = function () {          /* the demo keeps a small copy of the logo in the browser */
          var k = Math.min(1, 320 / img.width, 160 / img.height), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          logoData = c.toDataURL('image/png');
          $('img', prev).src = logoData; prev.hidden = false;
          URL.revokeObjectURL(img.src);
        };
        img.onerror = function () { clearLogo(); logoErr('Please use a PNG, JPG or WebP picture for the logo.'); };
        img.src = URL.createObjectURL(f);
      });
      $('button', prev).addEventListener('click', clearLogo);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var err = $('.form-err', form), bad = null, v = {};
        ['name', 'company', 'email', 'product', 'head', 'text'].forEach(function (n) {
          var el = F[n];
          v[n] = el.value.trim();
          var ok = !!v[n] && (n !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v[n]));
          el.classList.toggle('is-bad', !ok);
          if (!ok && !bad) bad = el;
        });
        if (bad) {
          err.textContent = bad === F.email && v.email ? 'Please check the email address.' : 'Please fill in all fields marked with *.';
          err.hidden = false; bad.focus();
          return;
        }
        if (!F.ok.checked) { err.textContent = 'Please agree that we may publish your review.'; err.hidden = false; return; }
        err.hidden = true;
        var list = load(RK) || [];
        list.push({ id: Date.now(), name: v.name, company: v.company, email: v.email, product: v.product, head: v.head, text: v.text, logo: logoData, date: new Date().toISOString().slice(0, 10), status: 'pending' });
        save(RK, list);
        form.reset(); clearLogo(); form.hidden = true; thanks.hidden = false;
        drawMine();
      });
      drawMine();
    }
  }

  /* the approval view */
  var pend = $('[data-rv-pending]');
  if (pend) {
    var appr = $('[data-rv-approved]');
    var row = function (r, done) {
      return '<div class="card adm-rv"><div><div class="kv"><div><span>Name</span><b>' + esc(r.name) + '</b></div><div><span>Company</span><b>' + esc(r.company) + '</b></div><div><span>Email</span><b>' + esc(r.email) +
        '</b></div><div><span>Product</span><b>' + esc(pname[r.product] || r.product) + '</b></div><div><span>Sent</span><b>' + esc(r.date) + '</b></div></div>' + logoImg(r) + '</div>' +
        '<div><div class="quote-head">' + esc(r.head) + '</div><div class="quote">“' + esc(r.text) + '”</div></div><div class="adm-act">' +
        (done ? '<span class="pill ok">Published on the site</span><button type="button" class="btn btn-ghost" data-act="pending" data-id="' + r.id + '">Take it back</button>'
          : '<button type="button" class="btn btn-green" data-act="approved" data-id="' + r.id + '">Approve — licence checked</button><button type="button" class="btn btn-ghost" data-act="rejected" data-id="' + r.id + '">Reject</button>') +
        '</div></div>';
    };
    var drawAdmin = function () {
      var list = load(RK) || [], p = list.filter(isPending), a = list.filter(isApproved);
      pend.innerHTML = p.length ? p.map(function (r) { return row(r, false); }).join('')
        : '<div class="adm-empty">No review is waiting. <a href="customer-reviews.html#write">Send a test review</a> to see how it works.</div>';
      appr.innerHTML = a.length ? a.map(function (r) { return row(r, true); }).join('')
        : '<div class="adm-empty">Nothing yet. An approved review shows on the <a href="customer-reviews.html">reviews page</a> and in the rotating blocks.</div>';
      $('[data-rv-np]').textContent = '(' + p.length + ')';
      $('[data-rv-na]').textContent = '(' + a.length + ')';
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (b) {
        var list = load(RK) || [];
        list.forEach(function (r) { if (String(r.id) === b.dataset.id) r.status = b.dataset.act; });
        save(RK, list.filter(function (r) { return r.status !== 'rejected'; }));
        drawAdmin();
      }
      if (e.target.closest('[data-rv-reset]')) { save(RK, null); drawAdmin(); }
    });
    drawAdmin();
  }

  /* ---------- 3. downloads: one list of versions ---------- */
  var DL = D.downloads, DK = 'undet-demo-downloads';
  if (DL) {
    var copy = function (list) { return list.map(function (r) { return Object.assign({}, r); }); };
    var edited = load(DK), rel = copy(edited || DL.releases);
    var label = function (pkg, v) { return pkg.pre + (v ? ' ' + v : '') + pkg.post; };
    var key = function (p, pkg) { return p.key + (pkg.key ? ':' + pkg.key : ''); };
    var newest = function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; };
    var groups = function (p) {         /* per file of a product: versions, newest first */
      return p.packages.map(function (pkg) {
        var rs = rel.filter(function (r) { return r.product === p.key && r.package === pkg.key; })
          .map(function (r, i) { return [r, i]; }).sort(function (a, b) { return newest(a[0], b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
        return { pkg: pkg, rs: rs };
      });
    };
    var latestMap = function () {
      var m = {};
      DL.products.forEach(function (p) { groups(p).forEach(function (g) { if (g.rs.length) m[key(p, g.pkg)] = g.rs[0]; }); });
      return m;
    };
    var card = function (p) {
      var gs = groups(p), latest = gs.filter(function (g) { return g.rs.length; });
      if (!latest.length) return '';
      var date = latest[0].rs[0].date, comp = '';
      latest.forEach(function (g) { if (!comp && g.rs[0].compat) comp = g.rs[0].compat; });
      var btns = latest.map(function (g, i) {
        return '<a class="btn ' + (i ? 'btn-ghost' : 'btn-primary') + ' dl-btn" href="' + esc(g.rs[0].url) + '" data-undet-dl="' + key(p, g.pkg) + '">' + esc((i ? '' : 'Download ') + label(g.pkg, g.rs[0].version)) + '</a>';
      }).join('');
      var old = [];
      gs.forEach(function (g) { g.rs.slice(1).forEach(function (r) { old.push({ pkg: g.pkg, r: r }); }); });
      old = old.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return newest(a[0].r, b[0].r) || a[1] - b[1]; }).map(function (x) { return x[0]; });
      var earlier = old.length ? '<details><summary>Earlier versions (' + old.length + ')</summary><ul class="dl-old">' + old.map(function (x) {
        var bits = [];
        if (x.r.date) bits.push('released ' + x.r.date);
        if (x.r.note) bits.push(x.r.note);
        return '<li><a href="' + esc(x.r.url) + '" target="_blank" rel="noopener">' + esc(label(x.pkg, x.r.version)) + '</a><span>' + esc(bits.join(' · ')) + '</span></li>';
      }).join('') + '</ul></details>' : '';
      return '<div class="card dl" id="' + p.key + '"><span class="tag">Latest version' + (date ? ' · released ' + date : '') + '</span><h3>' + esc(p.name) + '</h3>' +
        (comp ? '<p class="dl-compat">The latest version is compatible with ' + esc(comp) + '.</p>' : '') + btns + earlier + '</div>';
    };
    var drawCards = function () {      /* every group of the page shows its own products */
      $$('[data-dl-cards]').forEach(function (box) {
        var keys = (box.getAttribute('data-dl-cards') || '').split(',').filter(Boolean);
        var list = keys.length ? DL.products.filter(function (p) { return keys.indexOf(p.key) >= 0; }) : DL.products;
        box.innerHTML = list.map(card).join('');
      });
    };
    var syncLinks = function () { var m = latestMap(); $$('a[data-undet-dl]').forEach(function (a) { var r = m[a.dataset.undetDl]; if (r) a.href = r.url; }); };
    if (edited) { drawCards(); syncLinks(); }

    /* the editor view */
    var tbl = $('[data-dl-table]');
    if (tbl) {
      var dform = $('[data-dl-form]'), E = dform.elements, fl = '', editId = null, okMsg = document.createElement('p');
      okMsg.className = 'micro'; okMsg.hidden = true;
      dform.appendChild(okMsg);
      var flags = function (r) {
        var f = [];
        if (!r.version) f.push('no version number');
        if (!r.date) f.push('no date');
        if (/we\.tl|wetransfer/i.test(r.url)) f.push('temporary link');
        if (rel.some(function (x) { return x !== r && x.url === r.url; })) f.push('same link as another version');
        return f;
      };
      var product = function (k) { return DL.products.filter(function (x) { return x.key === k; })[0]; };
      var pkgOptions = function () {
        var p = product(E.product.value);
        E.package.innerHTML = p.packages.map(function (g) { return '<option value="' + g.key + '">' + esc(g.short) + '</option>'; }).join('');
        $('[data-dl-pkg]', dform).hidden = p.packages.length < 2;
      };
      var draw = function () {
        var h = '<table><thead><tr><th>Version</th><th>Released</th><th>Link</th><th>Status</th><th></th></tr></thead><tbody>';
        DL.products.forEach(function (p) {
          if (fl && fl !== p.key) return;
          var rows = [];
          groups(p).forEach(function (g) { g.rs.forEach(function (r, i) { rows.push({ r: r, g: g, latest: i === 0 }); }); });
          rows = rows.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return (b[0].latest - a[0].latest) || newest(a[0].r, b[0].r) || a[1] - b[1]; }).map(function (x) { return x[0]; });
          h += '<tr class="grp"><td colspan="5">' + esc(p.name) + ' · ' + rows.length + (rows.length === 1 ? ' version' : ' versions') + '</td></tr>';
          rows.forEach(function (x) {
            h += '<tr><td><b>' + esc(label(x.g.pkg, x.r.version)) + '</b>' + (x.r.compat ? '<small>Compatible with ' + esc(x.r.compat) + '</small>' : '') + (x.r.note ? '<small>' + esc(x.r.note) + '</small>' : '') +
              '</td><td>' + esc(x.r.date || '—') + '</td><td><small>' + esc(x.r.url) + '</small></td><td><span class="pill' + (x.latest ? ' ok">Latest' : '">Earlier') + '</span>' +
              flags(x.r).map(function (t) { return '<span class="pill warn">' + t + '</span>'; }).join('') +
              '</td><td class="act"><button type="button" data-ed="' + x.r.id + '">Edit</button><button type="button" class="del" data-rm="' + x.r.id + '">Remove</button></td></tr>';
          });
        });
        tbl.innerHTML = h + '</tbody></table>';
        $('[data-dl-filter]').innerHTML = '<button type="button" class="chip' + (fl ? '' : ' is-on') + '" data-f="">All products</button>' + DL.products.map(function (p) {
          return '<button type="button" class="chip' + (fl === p.key ? ' is-on' : '') + '" data-f="' + p.key + '">' + esc(p.name.replace(' (Project Creator)', '')) + '</button>';
        }).join('');
      };
      var fill = function (r) {
        editId = r ? r.id : null;
        dform.reset();
        if (r) E.product.value = r.product; else if (fl) E.product.value = fl;
        pkgOptions();
        if (r) { E.package.value = r.package; E.version.value = r.version; E.date.value = r.date; E.url.value = r.url; E.compat.value = r.compat || ''; E.note.value = r.note || ''; }
        $('[data-dl-ft]', dform).textContent = r ? 'Edit the version' : 'Add a version';
        $('[data-dl-save]', dform).textContent = r ? 'Save the changes' : 'Save the version';
        $('[data-dl-cancel]', dform).hidden = !r;
        $('.form-err', dform).hidden = true;
        $$('.is-bad', dform).forEach(function (x) { x.classList.remove('is-bad'); });
      };
      var commit = function () { save(DK, rel); draw(); };
      E.product.addEventListener('change', pkgOptions);
      dform.addEventListener('submit', function (e) {
        e.preventDefault();
        var err = $('.form-err', dform), bad = null;
        var v = { version: E.version.value.trim(), date: E.date.value, url: E.url.value.trim() };
        [['version', !!v.version], ['date', /^\d{4}-\d{2}-\d{2}$/.test(v.date)], ['url', /^https?:\/\/\S+$/i.test(v.url)]].forEach(function (c) {
          E[c[0]].classList.toggle('is-bad', !c[1]);
          if (!c[1] && !bad) bad = E[c[0]];
        });
        if (bad) { err.textContent = bad === E.url && v.url ? 'The link must start with https://' : 'Please fill in the version, the date and the link.'; err.hidden = false; bad.focus(); return; }
        var r = { product: E.product.value, package: E.package.value || '', version: v.version, date: v.date, url: v.url, compat: E.compat.value.trim().replace(/\.$/, ''), note: E.note.value.trim() };
        var was = editId;
        if (was) rel.forEach(function (x) { if (x.id === was) Object.assign(x, r); });
        else { r.id = rel.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; rel.push(r); }
        fl = r.product;
        fill(null); commit();
        okMsg.innerHTML = (was ? 'Changes saved. ' : 'Version added. ') + '<a href="undet-software-download-links.html#' + r.product + '">See it on the download page →</a>';
        okMsg.hidden = false;
      });
      document.addEventListener('click', function (e) {
        var c = e.target.closest('[data-dl-filter] .chip'), ed = e.target.closest('[data-ed]'), rm = e.target.closest('[data-rm]');
        if (c) { fl = c.dataset.f; draw(); }
        if (ed) { fill(rel.filter(function (x) { return String(x.id) === ed.dataset.ed; })[0]); okMsg.hidden = true; dform.scrollIntoView({ block: 'nearest' }); E.version.focus(); }
        if (rm) { rel = rel.filter(function (x) { return String(x.id) !== rm.dataset.rm; }); if (String(editId) === rm.dataset.rm) fill(null); commit(); }
        if (e.target.closest('[data-dl-cancel]')) fill(null);
        if (e.target.closest('[data-dl-reset]')) { save(DK, null); rel = copy(DL.releases); fl = ''; fill(null); okMsg.hidden = true; draw(); }
      });
      var uses = DL.uses || [];
      $('[data-dl-nuses]').textContent = uses.length;
      $('[data-dl-uses]').innerHTML = uses.map(function (u) { return '<li><a href="' + esc(u.file) + '">' + esc(u.title) + '</a><small>' + esc(u.file.replace('.html', '')) + '</small></li>'; }).join('');
      fill(null); draw();
    }
  }

  /* ---------- 4. Undet AI services: one list with the mark "Coming soon" ---------- */
  var AI = D.ai, AK = 'undet-demo-ai';
  if (AI && $('[data-ai-list]')) {
    var aiCopy = function () { return AI.map(function (s) { return Object.assign({}, s); }); };
    var aiRead = function () {          /* what was changed in this browser, put over the list of the site: a new or removed service never breaks the page */
      var kept = load(AK), base = aiCopy();
      if (!Array.isArray(kept)) return base;
      var out = [];
      kept.forEach(function (k) {
        var s = base.filter(function (x) { return k && x.key === k.key; })[0];
        if (!s || out.indexOf(s) >= 0) return;
        ['group', 'name', 'text'].forEach(function (f) { if (typeof k[f] === 'string') s[f] = k[f]; });
        if (typeof k.soon === 'boolean') s.soon = k.soon;
        out.push(s);
      });
      return out.concat(base.filter(function (x) { return out.indexOf(x) < 0; }));
    };
    var ai = aiRead();
    var aiShow = function () {
      $$('[data-ai-list]').forEach(function (box) {
        ai.forEach(function (s) {
          var el = $('[data-ai="' + s.key + '"]', box);
          if (!el) return;
          var meta = $('.aimeta', el), pill = $('.aisoon', el), name = $('h3', el) || $('b', el), text = $('p', el), tag = $('.tag', el);
          name.textContent = s.name;
          if (text) text.textContent = s.text;
          if (tag) tag.textContent = s.group;
          if (s.soon && !pill) { pill = document.createElement('span'); pill.className = 'aisoon'; pill.textContent = 'Coming soon'; (meta || el).appendChild(pill); }
          if (!s.soon && pill) pill.remove();
          box.appendChild(el);
        });
      });
      $$('[data-ai-note]').forEach(function (n) { n.hidden = !ai.some(function (s) { return s.soon; }); });
    };
    if (load(AK)) aiShow();

    /* the editor view */
    var at = $('[data-ai-table]');
    if (at) {
      var af = $('[data-ai-form]'), am = $('[data-ai-msg]'), aEd = null;
      var aiDraw = function () {
        at.innerHTML = '<table><thead><tr><th>Picture</th><th>Service</th><th>State on the site</th><th>Order</th><th></th></tr></thead><tbody>' + ai.map(function (s, i) {
          var n = esc(s.name);
          return '<tr data-k="' + esc(s.key) + '"' + (aEd === s.key ? ' class="is-edit"' : '') + '><td><img src="' + esc(s.img) + '" alt=""></td><td><b>' + n + '</b><small>' + esc(s.group) + '</small></td>' +
            '<td><span class="aisw" role="group" aria-label="State of ' + n + '"><button type="button" data-soon="0" aria-pressed="' + !s.soon + '">Open</button><button type="button" data-soon="1" aria-pressed="' + s.soon + '">Coming soon</button></span></td>' +
            '<td class="ord"><button type="button" data-mv="-1" aria-label="Move ' + n + ' up"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-mv="1" aria-label="Move ' + n + ' down"' + (i < ai.length - 1 ? '' : ' disabled') + '>↓</button></td>' +
            '<td class="act"><button type="button" data-ai-ed>Edit text</button></td></tr>';
        }).join('') + '</tbody></table>';
      };
      var aiSave = function (msg) { save(AK, ai.map(function (s) { return { key: s.key, group: s.group, name: s.name, text: s.text, soon: s.soon }; })); aiDraw(); aiShow(); am.textContent = msg; };
      var aiClose = function () { aEd = null; af.hidden = true; };
      at.addEventListener('click', function (e) {
        var b = e.target.closest('button'), row = e.target.closest('tr[data-k]');
        if (!b || !row) return;
        var s = ai.filter(function (x) { return x.key === row.dataset.k; })[0], i = ai.indexOf(s), again;
        if (b.dataset.soon) { s.soon = b.dataset.soon === '1'; aiSave(s.name + (s.soon ? ': marked “Coming soon”.' : ': open. The mark is gone.')); again = '[data-soon="' + b.dataset.soon + '"]'; }
        else if (b.dataset.mv) { ai.splice(i, 1); ai.splice(i + (+b.dataset.mv), 0, s); aiSave(s.name + ': moved.'); again = '[data-mv="' + b.dataset.mv + '"]:not(:disabled),[data-mv]:not(:disabled)'; }
        else {
          aEd = s.key; aiDraw(); af.hidden = false; af.elements.group.value = s.group; af.elements.name.value = s.name; af.elements.text.value = s.text;
          $('.form-err', af).hidden = true; af.scrollIntoView({ block: 'nearest' }); af.elements.name.focus(); return;
        }
        var f = $('tr[data-k="' + s.key + '"] ' + again.split(',')[0], at) || $('tr[data-k="' + s.key + '"] ' + again.split(',').pop(), at);
        if (f) f.focus();
      });
      af.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = {}, s = ai.filter(function (x) { return x.key === aEd; })[0];
        ['group', 'name', 'text'].forEach(function (k) { v[k] = af.elements[k].value.replace(/\s+/g, ' ').trim(); });
        ['name', 'text'].forEach(function (k) { af.elements[k].classList.toggle('is-bad', !v[k]); });
        if (!v.name || !v.text) { $('.form-err', af).hidden = false; af.elements[v.name ? 'text' : 'name'].focus(); return; }
        Object.assign(s, v); aiClose(); aiSave(s.name + ': saved.');
      });
      $('[data-ai-cancel]').addEventListener('click', function () { aiClose(); aiDraw(); });
      $('[data-ai-reset]').addEventListener('click', function () { save(AK, null); ai = aiCopy(); aiClose(); aiDraw(); aiShow(); am.textContent = 'The list is as it was at the start.'; });
      aiDraw();
    }
  }
})();
