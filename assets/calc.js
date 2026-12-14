/* UNDET calculators — vanilla JS, no dependencies.
   Usage: <div class="calc" data-calc="roi" data-product="Undet for Revit" data-price="1200" data-trial="#trial"></div>
          <div class="calc" data-calc="ares" data-trial="#trial"></div>
   All numbers are the visitor's own assumptions; nothing is sent anywhere. */
(function () {
  var WEEKS = 46, DAYS = 230;
  var eur = function (v) { return '€' + Math.round(v).toLocaleString('en-US'); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function range(id, label, min, max, step, val, unit, hint) {
    return '<div class="fld"><label for="' + id + '">' + label + ' <output data-for="' + id + '"></output></label>' +
      '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" data-unit="' + (unit || '') + '">' +
      (hint ? '<small>' + hint + '</small>' : '') + '</div>';
  }
  function money(id, label, val, hint) {
    return '<div class="fld"><label for="' + id + '">' + label + ' <span>€ <input type="number" id="' + id + '" min="0" step="10" value="' + val + '"></span></label>' +
      (hint ? '<small>' + hint + '</small>' : '') + '</div>';
  }
  function seg(name, opts, def) {
    return '<div class="seg" data-seg="' + name + '">' + opts.map(function (o) {
      return '<button type="button" data-val="' + o[0] + '" aria-pressed="' + (o[0] === def) + '">' + o[1] + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function wire(root, update) {
    root.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', update); });
    root.querySelectorAll('.seg').forEach(function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        s.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        s.dataset.value = b.dataset.val; update();
      });
      s.dataset.value = (s.querySelector('[aria-pressed=true]') || {dataset: {}}).dataset.val;
    });
  }
  function outputs(root) {
    root.querySelectorAll('output[data-for]').forEach(function (o) {
      var i = root.querySelector('#' + o.dataset.for); o.textContent = (i.dataset.unit === '€' ? '€' + i.value : i.value + (i.dataset.unit ? ' ' + i.dataset.unit : ''));
    });
  }
  function bars(rows, max) {
    return '<div class="bars">' + rows.map(function (r) {
      return '<div class="bar-row"><span>' + r[0] + '</span><span><i class="' + (r[3] || '') + '" style="width:' + Math.max(2, 100 * r[1] / max) + '%"></i></span><b>' + r[2] + '</b></div>';
    }).join('') + '</div>';
  }
  var COPY_BTN = '<button type="button" class="btn btn-ghost" data-o="copy">Copy this calculation</button>' +
    '<textarea class="calc-copy" data-o="copytext" readonly hidden aria-label="Calculation summary"></textarea>';
  function copier(root, getLines) {
    var btn = root.querySelector('[data-o=copy]'), ta = root.querySelector('[data-o=copytext]');
    btn.addEventListener('click', function () {
      var text = getLines().join('\n') + '\n\nCalculated on www.undet.com';
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy this calculation'; }, 2500); };
      var fallback = function () { ta.value = text; ta.hidden = false; ta.focus(); ta.select(); btn.textContent = 'Select the text below and copy it'; };
      try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
    });
  }

  /* ---------- 1. Productivity ROI (Undet for AutoCAD / Revit / SketchUp) ---------- */
  function roi(root) {
    var u = 'u' + Math.random().toString(36).slice(2, 7);
    var product = root.dataset.product || 'Undet', price = +root.dataset.price || 1200, trial = root.dataset.trial || '#trial';
    var L = (root.dataset.labels || 'careful|typical goal|best case').split('|');
    var maxN = +root.dataset.max || 25;
    var tiers = (root.dataset.tiers || '').split(',').filter(Boolean).map(Number), extra = +root.dataset.extra || price;
    function licCost(n) { return !tiers.length ? n * price : n <= tiers.length ? tiers[n - 1] : tiers[tiers.length - 1] + (n - tiers.length) * extra; }
    root.innerHTML =
      '<div class="calc-in"><h3>Your team today</h3>' +
      range(u + 'n', 'People who draft or model from point clouds', 1, maxN, 1, Math.min(3, maxN), 'people', 'More than ' + maxN + ' people? Contact us.') +
      range(u + 'h', 'Hours per person per week on point cloud work', 4, 40, 1, 20, 'h') +
      range(u + 'r', 'Cost of one working hour', 5, 150, 5, 35, '€', 'Salary and overheads — or your billing rate.') +
      '<div class="fld"><label>Productivity gain with ' + product + '</label>' +
      seg('gain', [['10', '+10%', 'minimum'], ['30', '+30%', L[0]], ['50', '+50%', L[1]], ['100', '2×', L[2]]], '30') +
      '<small>' + (root.dataset.note || 'These are scenarios, not promises. Test your own number in the free trial.') + '</small></div></div>' +
      '<div class="calc-out"><h3>What it is worth per year</h3><div class="big" data-o="net"></div>' +
      '<div data-o="bars"></div><div class="kpis">' +
      '<div class="kpi"><b data-o="hours"></b><span>working hours freed per year</span></div>' +
      '<div class="kpi"><b data-o="value"></b><span>value of that time</span></div>' +
      '<div class="kpi"><b data-o="lic"></b><span>' + product + ' licences per year</span></div>' +
      '<div class="kpi"><b data-o="pay"></b><span>until the licence has paid for itself</span></div></div>' +
      '<a class="btn btn-primary" href="' + trial + '">Start free trial — test it on your project</a>' +
      COPY_BTN +
      '<p class="calc-note">Based on ' + WEEKS + ' working weeks. ' + (tiers.length ? 'Licence cost: team prices, ' + eur(price) + ' for one user per year' : 'Licence price: ' + eur(price) + ' per user per year') + ', excl. VAT. Your numbers stay in your browser.</p></div>';
    var q = function (s) { return root.querySelector(s); }, o = function (k) { return q('[data-o=' + k + ']'); }, summary = [];
    function update() {
      outputs(root);
      var n = +q('#' + u + 'n').value, h = +q('#' + u + 'h').value, r = +q('#' + u + 'r').value, g = +q('[data-seg=gain]').dataset.value / 100;
      var base = n * h * WEEKS, saved = base * g / (1 + g), value = saved * r, lic = licCost(n), net = value - lic;
      var payDays = value > 0 ? lic / (value / DAYS) : 0;
      o('net').innerHTML = (net >= 0 ? eur(net) : '−' + eur(-net)) + '<small>net gain per year, after the licence cost · ' + (value / lic).toFixed(1) + '× return</small>';
      o('hours').textContent = num(saved) + ' h'; o('value').textContent = eur(value); o('lic').textContent = eur(lic);
      o('pay').textContent = payDays < 1 ? 'under 1 day' : payDays > DAYS ? 'not with these numbers' : Math.ceil(payDays) + ' working days';
      o('bars').innerHTML = bars([['Today', base, num(base) + ' h'], ['With Undet', base - saved, num(base - saved) + ' h', 'c']], base);
      summary = [
        product + ' — what it is worth for our team', '',
        'Team: ' + n + ' people, ' + h + ' h per week each on point cloud work, ' + eur(r) + ' per hour',
        'Productivity gain: +' + Math.round(g * 100) + '%',
        'Hours freed per year: ' + num(saved) + ' h', 'Value of that time: ' + eur(value),
        'Licence cost per year: ' + eur(lic), 'Net gain per year: ' + eur(net)];
    }
    wire(root, update); update(); copier(root, function () { return summary; });
  }

  /* ---------- 2. AutoCAD -> ARES Commander + Undet: cost and productivity ---------- */
  function ares(root) {
    var u = 'a' + Math.random().toString(36).slice(2, 7), trial = root.dataset.trial || '#trial';
    var P1 = +root.dataset.price1 || 1075, P3 = (+root.dataset.price3 || 2790) / 3;
    root.innerHTML =
      '<div class="calc-in"><h3>Your CAD seats today</h3>' +
      range(u + 'n', 'CAD seats used for point cloud drafting', 1, 25, 1, 5, 'seats', 'More than 25 seats? Contact us.') +
      money(u + 'a', 'AutoCAD subscription, per seat per year', root.dataset.autocad || 1850, 'Use the price on your own invoice.') +
      money(u + 'p', 'Point cloud plug-in for AutoCAD, per seat per year', root.dataset.plugin || 1200, 'AutoCAD has basic point cloud tools. For efficient drafting, teams often add a plug-in. Example: Undet for AutoCAD €1,200. Enter 0 if you use none.') +
      range(u + 'm', 'Seats you move to ARES Commander + Undet', 0, 5, 1, 5, 'seats', 'Keep a few AutoCAD seats if a client or a special tool needs them.') +
      '<div class="fld"><label>ARES Commander + Undet plan</label>' +
      seg('plan', [['1', '1 year', eur(P1) + ' per seat'], ['3', '3 years', eur(P3) + ' per seat per year']], '1') + '</div>' +
      '<label class="toggle"><input type="checkbox" id="' + u + 'b"> Add a productivity boost</label>' +
      '<div class="boost" hidden>' +
      range(u + 'h', 'Hours per seat per week on point cloud work', 4, 40, 1, 20, 'h') +
      range(u + 'r', 'Cost of one working hour', 5, 150, 5, 35, '€') +
      '<div class="fld"><label>Faster work with large point clouds</label>' + seg('boost', [['10', '+10%'], ['20', '+20%'], ['30', '+30%']], '10') +
      '<small>Choose your own, careful number. The free trial shows what is real for your team.</small></div></div></div>' +
      '<div class="calc-out"><h3>Your saving per year</h3><div class="big" data-o="save"></div>' +
      '<div data-o="bars"></div><div class="kpis">' +
      '<div class="kpi"><b data-o="cur"></b><span>you pay today, per year</span></div>' +
      '<div class="kpi"><b data-o="new"></b><span>after the move, per year</span></div>' +
      '<div class="kpi"><b data-o="s3"></b><span>licence saving over 3 years</span></div>' +
      '<div class="kpi"><b data-o="tot"></b><span data-o="totl">total benefit per year</span></div></div>' +
      '<a class="btn btn-primary" href="' + trial + '">Try ARES Commander + Undet free</a>' +
      COPY_BTN +
      '<p class="calc-note">Prices excl. VAT. ARES Commander + Undet: ' + eur(P1) + ' for 1 year or ' + eur(P3 * 3) + ' for 3 years, per seat. ARES Commander works with native DWG files. Your numbers stay in your browser.</p></div>';
    var q = function (s) { return root.querySelector(s); }, o = function (k) { return q('[data-o=' + k + ']'); };
    var nI = q('#' + u + 'n'), mI = q('#' + u + 'm'), bI = q('#' + u + 'b'), all = true, summary = [];
    mI.addEventListener('input', function () { all = +mI.value >= +nI.value; });
    function update() {
      mI.max = nI.value; if (all || +mI.value > +nI.value) mI.value = nI.value;
      q('.boost').hidden = !bI.checked; outputs(root);
      var n = +nI.value, m = +mI.value, a = +q('#' + u + 'a').value || 0, p = +q('#' + u + 'p').value || 0;
      var price = q('[data-seg=plan]').dataset.value === '3' ? P3 : P1;
      var cur = n * (a + p), nw = m * price + (n - m) * (a + p), save = cur - nw, pct = cur ? Math.round(100 * save / cur) : 0;
      var boost = 0;
      if (bI.checked) { var b = +q('[data-seg=boost]').dataset.value / 100; boost = m * +q('#' + u + 'h').value * WEEKS * +q('#' + u + 'r').value * b / (1 + b); }
      /* honest when the move does not pay back: a higher cost is shown as a higher cost, never as a negative saving */
      var sg = function (v) { return (v < 0 ? '−' : '') + eur(Math.abs(v)); };
      o('save').innerHTML = save >= 0 ? eur(save) + '<small>lower licence cost per year · −' + pct + '%</small>'
        : eur(-save) + '<small>higher licence cost per year with these prices · +' + (-pct) + '%</small>';
      o('cur').textContent = eur(cur); o('new').textContent = eur(nw); o('s3').textContent = sg(save * 3);
      o('tot').textContent = sg(save + boost); o('totl').textContent = bI.checked ? 'saving + ' + eur(boost) + ' of freed time per year' : 'total benefit per year (add the boost)';
      var rows = [['Today', cur, eur(cur)], ['ARES + Undet', nw, eur(nw), 'c']];
      if (bI.checked) rows.push(['Time freed', boost, eur(boost), 'o']);
      o('bars').innerHTML = bars(rows, Math.max(cur, 1));
      summary = [
        'Moving from AutoCAD to ARES Commander + Undet', '',
        n + ' seats today: ' + eur(a) + ' AutoCAD + ' + eur(p) + ' point cloud plug-in per seat per year = ' + eur(cur) + ' per year',
        m + ' seats moved to ARES Commander + Undet at ' + eur(price) + ' per seat per year',
        'New cost per year: ' + eur(nw), (save >= 0 ? 'Licence saving per year: ' + eur(save) + ' (−' + pct + '%)' : 'Higher licence cost per year: ' + eur(-save) + ' (+' + (-pct) + '%)'), 'Over 3 years: ' + sg(save * 3)]
        .concat(bI.checked ? ['Value of freed time per year: ' + eur(boost)] : []);
    }
    wire(root, update); update(); copier(root, function () { return summary; });
  }

  function init() { document.querySelectorAll('.calc[data-calc]').forEach(function (c) { if (c.dataset.ready) return; c.dataset.ready = 1; (c.dataset.calc === 'ares' ? ares : roi)(c); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
