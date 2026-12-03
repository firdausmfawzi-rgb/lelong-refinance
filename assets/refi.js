/* refinance.lelongbidgroup.com page script, shared by / (BM) and /en/ (EN). No libraries, nothing sent anywhere:
   the calculator runs in the browser, the WhatsApp buttons only open a prefilled chat to Sarah (Team Mortgage Jay),
   and the document checklist / theme / language live in this browser's localStorage. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, LANG = H.lang === 'en' ? 'en' : 'ms';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var WA = '60108380535', CODE = 'JAY-WEB-RF';

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
    return null;
  }
  function $(id) { return D.getElementById(id); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  var T = {
    ms: {
      per: '/bulan', months: 'bulan',
      save: 'Jimat ansuran', more: 'Ansuran naik',
      intSave: 'Jimat {x}', intMore: 'Naik {x}',
      be: '≈ {n} bulan', beNone: 'Tiada',
      ok: 'Ansuran turun dan jumlah faedah pun turun. Seterusnya: semak kos sebenar dan tempoh lock-in pinjaman lama.',
      slow: 'Ada penjimatan, tetapi kos ambil kira-kira {n} bulan untuk pulang. Berbaloi jika anda simpan rumah lebih lama daripada itu.',
      longer: 'Ansuran turun, tetapi jumlah faedah naik {x} kerana tempoh lebih panjang.',
      bad: 'Dengan angka ini ansuran tidak turun. Cuba kadar atau tempoh lain, atau tanya Sarah.',
      cashOk: 'Anggaran kasar sebelum penilaian bank. Nilai penilaian boleh berbeza daripada harga pasaran, dan kelayakan bergantung pada pendapatan anda (DSR).',
      noCash: 'Tiada tunai dengan angka ini: baki pinjaman dan kos melebihi had margin.',
      msgSave: 'Salam Sarah, saya dah kira refinance di refinance.lelongbidgroup.com:\n- Baki pinjaman: {b}\n- Kadar sekarang: {r1}%, baki {n1} tahun\n- Kadar sasaran: {r2}%, {n2} tahun\n- Anggaran beza ansuran: {d}/bulan\nBoleh bantu semak? Kod: ' + CODE,
      msgCash: 'Salam Sarah, saya nak semak refinance untuk keluarkan tunai (kiraan di refinance.lelongbidgroup.com):\n- Nilai rumah: {mv}\n- Baki pinjaman: {b}\n- Margin: {m}%\n- Anggaran tunai: {c}\nBoleh bantu semak? Kod: ' + CODE,
      done: '{a} daripada {b} siap',
      disc: '{p}% bawah nilai bank', noDisc: 'Tiada diskaun',
      msgAuc: 'Salam Sarah, saya beli rumah lelong dan nak semak refinance (kiraan di refinance.lelongbidgroup.com):\n- Harga beli: {b}\n- Anggaran nilai bank: {v}\n- Baki pinjaman: {l}\n- Anggaran tunai: {c}\nBoleh bantu semak? Kod: ' + CODE,
      typed: ['semak kadar, tempoh & kos dahulu', 'kira ansuran baharu dalam 30 saat', 'tahu bila refinance tak berbaloi', 'bincang dengan Sarah, tiada komitmen']
    },
    en: {
      per: '/month', months: 'months',
      save: 'Monthly saving', more: 'Instalment goes up',
      intSave: 'Save {x}', intMore: 'Up {x}',
      be: '≈ {n} months', beNone: 'None',
      ok: 'Your instalment and total interest both go down. Next: check the real costs and the old loan\'s lock-in period.',
      slow: 'There is a saving, but the costs take about {n} months to pay back. Worth it if you keep the house longer than that.',
      longer: 'Your instalment goes down, but total interest goes up by {x} because the tenure is longer.',
      bad: 'With these numbers the instalment does not go down. Try another rate or tenure, or ask Sarah.',
      cashOk: 'A rough estimate before the bank\'s valuation. The valuation can differ from the market price, and eligibility depends on your income (DSR).',
      noCash: 'No cash with these numbers: the loan balance and costs are above the margin limit.',
      msgSave: 'Hi Sarah, I did a refinance calculation on refinance.lelongbidgroup.com:\n- Loan balance: {b}\n- Current rate: {r1}%, {n1} years left\n- Target rate: {r2}%, {n2} years\n- Estimated difference: {d}/month\nCould you help me check? Code: ' + CODE,
      msgCash: 'Hi Sarah, I\'d like to check a cash-out refinance (calculated on refinance.lelongbidgroup.com):\n- House value: {mv}\n- Loan balance: {b}\n- Margin: {m}%\n- Estimated cash: {c}\nCould you help me check? Code: ' + CODE,
      done: '{a} of {b} done',
      disc: '{p}% below bank value', noDisc: 'No discount',
      msgAuc: 'Hi Sarah, I bought an auction home and would like to check a refinance (calculated on refinance.lelongbidgroup.com):\n- Price paid: {b}\n- Estimated bank value: {v}\n- Loan balance: {l}\n- Estimated cash: {c}\nCould you help me check? Code: ' + CODE,
      typed: ['check the rate, tenure & costs first', 'work out a new instalment in 30 seconds', 'know when refinancing is not worth it', 'talk to Sarah, no commitment']
    }
  }[LANG];

  /* ---------------------------------------------------------------- theme + language */
  var themeBtn = $('theme');
  function syncTheme() { if (themeBtn) themeBtn.setAttribute('aria-pressed', H.getAttribute('data-theme') === 'light' ? 'true' : 'false'); }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var t = H.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    H.setAttribute('data-theme', t); store('refi.theme', t); syncTheme();
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'light' ? '#f3f5fa' : '#050b16');
    if (hero.recolor) hero.recolor();
  });
  Array.prototype.forEach.call(D.querySelectorAll('.lang a[data-lang]'), function (a) {
    a.addEventListener('click', function () { store('refi.lang', a.getAttribute('data-lang')); });
  });

  /* ---------------------------------------------------------------- typed status line (proses) */
  var typed = $('typed');
  if (typed && !RM) {
    var lines = T.typed, li = 0, ci = lines[0].length, del = true;
    setTimeout(function tick() {
      var s = lines[li];
      if (del) { ci--; if (ci <= 0) { del = false; li = (li + 1) % lines.length; } }
      else { ci++; if (ci >= lines[li].length) { del = true; typed.textContent = lines[li]; return setTimeout(tick, 2600); } }
      typed.textContent = (del ? s : lines[li]).slice(0, Math.max(0, ci));
      setTimeout(tick, del ? 26 : 48);
    }, 2600);
  }

  /* ---------------------------------------------------------------- tabs (calculator + documents) */
  function tabs(list, onChange) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role=tab]'));
    function pick(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        $(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) b.focus();
      if (onChange) onChange(b);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : null;
        if (j === null) return;
        e.preventDefault(); pick(btns[(j + btns.length) % btns.length], true);
      });
    });
    return pick;
  }

  /* ---------------------------------------------------------------- calculator */
  var fmt = new Intl.NumberFormat('en-MY', { maximumFractionDigits: 0 });
  function rm(x) { return (x < 0 ? '-' : '') + 'RM' + fmt.format(Math.abs(Math.round(x))); }
  function pmt(P, rate, yrs) {
    var n = Math.round(yrs * 12), r = rate / 1200;
    if (n <= 0 || P <= 0) return 0;
    return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
  }
  // Rough refinance cost: stamp duty 0.5% of the new loan + legal fee on the loan scale (1.25% of the first RM500k,
  // 1% above, at least RM500) + RM1,000 for valuation and disbursements. Shown as an estimate the user can overwrite.
  function legal(L) { return Math.max(500, Math.min(L, 5e5) * 0.0125 + Math.max(0, L - 5e5) * 0.01); }
  function estCost(L) { return L > 0 ? Math.round((L * 0.005 + legal(L) + 1000) / 100) * 100 : 0; }

  function tween(el, to, show) {
    if (!el) return;
    if (RM || el._v === undefined) { el._v = to; el.textContent = show(to); return; }
    var from = el._v, t0 = performance.now(), dur = 420;
    cancelAnimationFrame(el._raf);
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = show(from + (to - from) * e);
      if (k < 1) el._raf = requestAnimationFrame(step); else el._v = to;
    })(t0);
  }

  function Panel(pan) {
    var fields = {}, self = this;
    Array.prototype.forEach.call(pan.querySelectorAll('.field'), function (f) {
      var k = f.getAttribute('data-k'), num = f.querySelector('input[type=number]'), rng = f.querySelector('input[type=range]'),
          auto = f.querySelector('.auto');
      var o = fields[k] = { num: num, rng: rng, auto: auto, isAuto: !!auto };
      function clamp(v) { var lo = +num.min, hi = +num.max; return isNaN(v) ? lo : Math.min(hi, Math.max(lo, v)); }
      o.get = function () { var v = parseFloat(num.value); return isNaN(v) ? 0 : v; };
      o.set = function (v) { num.value = v; if (rng) rng.value = v; };
      num.addEventListener('input', function () {
        if (rng) rng.value = num.value;
        if (o.isAuto && auto) { o.isAuto = false; auto.setAttribute('aria-pressed', 'false'); }
        self.calc();
      });
      num.addEventListener('change', function () { o.set(clamp(parseFloat(num.value))); self.calc(); });
      if (rng) rng.addEventListener('input', function () {
        num.value = rng.value;
        if (o.isAuto && auto) { o.isAuto = false; auto.setAttribute('aria-pressed', 'false'); }
        self.calc();
      });
      if (auto) auto.addEventListener('click', function () { o.isAuto = true; auto.setAttribute('aria-pressed', 'true'); self.calc(); });
    });
    this.f = fields; this.mode = pan.getAttribute('data-mode'); this.p = pan.id.slice(-1);
  }
  Panel.prototype.v = function (k) { return this.f[k] ? this.f[k].get() : 0; };
  Panel.prototype.autoCost = function (loan) {
    var c = this.f.cost; if (!c) return 0;
    if (c.isAuto) c.set(estCost(loan));
    return c.get();
  };
  Panel.prototype.calc = function () {
    var p = this.p, el = function (id) { return $(p + '-' + id); }, verdict = el('verdict'), wa = el('wa');
    if (this.mode === 'save') {
      var B = this.v('bal'), r1 = this.v('r1'), n1 = this.v('n1'), r2 = this.v('r2'), n2 = this.v('n2');
      var cost = this.autoCost(B);
      var oldP = pmt(B, r1, n1), newP = pmt(B, r2, n2), diff = oldP - newP;
      var intOld = oldP * Math.round(n1 * 12) - B, intNew = newP * Math.round(n2 * 12) - B, intSave = intOld - intNew;
      var be = diff > 0 ? Math.ceil(cost / diff) : 0;
      var big = el('big'); big.parentNode.classList.toggle('neg', diff < 0);
      el('label').textContent = diff < 0 ? T.more : T.save;
      tween(big, Math.abs(diff), rm);
      tween(el('old'), oldP, rm); tween(el('new'), newP, rm);
      var mx = Math.max(oldP, newP) || 1;
      el('bar-old').style.width = (oldP / mx * 100).toFixed(1) + '%';
      el('bar-new').style.width = (newP / mx * 100).toFixed(1) + '%';
      el('be').textContent = diff > 0 ? fill(T.be, { n: fmt.format(be) }) : T.beNone;
      var ii = el('int'); ii.textContent = fill(intSave >= 0 ? T.intSave : T.intMore, { x: rm(Math.abs(intSave)) });
      ii.className = intSave >= 0 ? 'pos' : 'neg';
      peek(el, diff < 0 ? T.more : T.save, rm(Math.abs(diff)) + T.per, diff < 0 ? 'neg' : '');
      if (diff <= 0) { verdict.className = 'verdict bad'; verdict.textContent = T.bad; }
      else if (intSave < 0) { verdict.className = 'verdict warn'; verdict.textContent = fill(T.longer, { x: rm(-intSave) }); }
      else if (be > 48) { verdict.className = 'verdict warn'; verdict.textContent = fill(T.slow, { n: fmt.format(be) }); }
      else { verdict.className = 'verdict ok'; verdict.textContent = T.ok; }
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(fill(T.msgSave, {
        b: rm(B), r1: r1.toFixed(2), n1: n1, r2: r2.toFixed(2), n2: n2, d: rm(diff)
      }));
    } else {
      var MV = this.v('mv'), m = this.v('m'), Bc = this.v('bal'), rr = this.v('r2'), nn = this.v('n2');
      var loan = MV * m / 100, c = this.autoCost(loan), cash = loan - Bc - c, np = pmt(loan, rr, nn);
      var bigc = el('big'); bigc.parentNode.classList.toggle('neg', cash < 0);
      tween(bigc, Math.max(0, cash), rm);
      tween(el('loan'), loan, rm); tween(el('pmt'), np, rm); tween(el('cost'), c, rm);
      var tot = Math.max(loan, Bc + c) || 1;
      el('seg-bal').style.width = (Math.min(Bc, tot) / tot * 100).toFixed(1) + '%';
      el('seg-cost').style.width = (Math.min(c, Math.max(0, tot - Bc)) / tot * 100).toFixed(1) + '%';
      el('seg-cash').style.width = (Math.max(0, cash) / tot * 100).toFixed(1) + '%';
      peek(el, null, rm(Math.max(0, cash)), cash > 0 ? 'gold' : 'neg');
      // hero equity card follows the cash calculator
      var mc = $('m-cash');
      if (mc) {
        $('m-mv').textContent = rm(MV); $('m-bal').textContent = rm(Bc); mc.textContent = rm(Math.max(0, cash));
        $('m-bar-bal').style.setProperty('--w', (MV ? Math.min(100, Bc / MV * 100) : 0).toFixed(1) + '%');
      }
      Array.prototype.forEach.call(D.querySelectorAll('.presets button[data-v]'), function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === MV); });
      verdict.className = cash > 0 ? 'verdict ok' : 'verdict bad';
      verdict.textContent = cash > 0 ? T.cashOk : T.noCash;
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(fill(T.msgCash, {
        mv: rm(MV), b: rm(Bc), m: m, c: rm(Math.max(0, cash))
      }));
    }
  };

  function peek(el, label, text, cls) {
    var b = el('peek'); if (!b) return;
    b.textContent = text; b.className = cls;
    if (label) el('peek-l').textContent = label;
  }

  var panels = {};
  Array.prototype.forEach.call(D.querySelectorAll('.pan[data-mode]'), function (pan) { var P = new Panel(pan); panels[pan.id] = P; P.calc(); });
  var calcTabs = $('calc-tabs'), pickCalc = calcTabs ? tabs(calcTabs) : null;
  // links like "Keluarkan tunai" in section 05 open the matching calculator tab
  Array.prototype.forEach.call(D.querySelectorAll('a[data-tab]'), function (a) {
    a.addEventListener('click', function () { var b = $(a.getAttribute('data-tab')); if (b && pickCalc) pickCalc(b); });
  });

  /* ---------------------------------------------------------------- auction equity (section 04) */
  if ($('au-buy')) (function () {
    var F = {};
    ['buy', 'val', 'bal'].forEach(function (k) {
      var n = $('au-' + k), r = n.closest('.field').querySelector('input[type=range]');
      F[k] = n;
      n.addEventListener('input', function () { r.value = n.value; calc(); });
      n.addEventListener('change', function () {
        var x = Math.min(+n.max, Math.max(+n.min, parseFloat(n.value) || 0)); n.value = x; r.value = x; calc();
      });
      r.addEventListener('input', function () { n.value = r.value; calc(); });
    });
    function v(k) { var x = parseFloat(F[k].value); return isNaN(x) ? 0 : x; }
    function w(id, x) { $(id).style.width = x.toFixed(1) + '%'; }
    function calc() {
      var B = v('buy'), V = v('val'), L = v('bal'), loan = V * 0.8, c = estCost(loan), cash = loan - L - c, mx = Math.max(B, V) || 1;
      $('au-o-buy').textContent = rm(B); $('au-o-val').textContent = rm(V); $('au-o-loan').textContent = rm(loan);
      w('au-bar-buy', B / mx * 100); w('au-bar-val', V / mx * 100);
      var tot = Math.max(loan, L + c) || 1;
      w('au-seg-bal', Math.min(L, tot) / tot * 100);
      w('au-seg-cost', Math.min(c, Math.max(0, tot - L)) / tot * 100);
      w('au-seg-cash', Math.max(0, cash) / tot * 100);
      var d = V > 0 ? Math.round((V - B) / V * 100) : 0, db = $('au-disc');
      db.textContent = d > 0 ? fill(T.disc, { p: d }) : T.noDisc; db.className = d > 0 ? 'au-badge' : 'au-badge none';
      tween($('au-eq'), Math.max(0, V - L), rm);
      tween($('au-cash'), Math.max(0, cash), rm); $('au-cash').className = cash > 0 ? 'pos' : 'neg';
      $('au-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(fill(T.msgAuc, { b: rm(B), v: rm(V), l: rm(L), c: rm(Math.max(0, cash)) }));
    }
    calc();
    // carry the numbers into the cash-out calculator
    $('au-go').addEventListener('click', function () {
      var P = panels['pan-b']; if (!P) return;
      P.f.mv.set(Math.min(3e6, Math.max(1e5, v('val')))); P.f.bal.set(Math.min(2e6, v('bal'))); if (P.f.m) P.f.m.set(80);
      P.calc(); if (pickCalc) pickCalc($('tab-b'));
    });
  })();

  // home value presets: fill the field and recalculate
  Array.prototype.forEach.call(D.querySelectorAll('.presets button[data-v]'), function (b) {
    b.addEventListener('click', function () {
      var f = b.closest('.field'), n = f && f.querySelector('input[type=number]');
      if (!n) return;
      n.value = b.getAttribute('data-v'); n.dispatchEvent(new Event('change'));
    });
  });

  /* ---------------------------------------------------------------- documents checklist */
  var docTabs = $('doc-tabs');
  if (docTabs) {
    var saved = {};
    try { saved = JSON.parse(store('refi.docs') || '{}') || {}; } catch (e) { saved = {}; }
    var boxes = D.querySelectorAll('.check input[data-id]');
    Array.prototype.forEach.call(boxes, function (b) {
      b.checked = !!saved[b.getAttribute('data-id')];
      b.addEventListener('change', function () {
        saved[b.getAttribute('data-id')] = b.checked;
        store('refi.docs', JSON.stringify(saved)); count();
      });
    });
    var count = function () {
      var pan = D.querySelector('.docs [role=tabpanel]:not([hidden])'); if (!pan) return;
      var all = pan.querySelectorAll('input[data-id]'), on = pan.querySelectorAll('input[data-id]:checked');
      $('d-count').textContent = fill(T.done, { a: on.length, b: all.length });
      $('d-bar').style.width = (all.length ? on.length / all.length * 100 : 0) + '%';
    };
    tabs(docTabs, count); count();
  }

  /* ---------------------------------------------------------------- reveal, rail highlight, phone dock */
  var rvs = D.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(rvs, function (r) { io.observe(r); });
  } else Array.prototype.forEach.call(rvs, function (r) { r.classList.add('in'); });

  var rail = D.querySelector('.rail .wrap');
  if (rail && 'IntersectionObserver' in window) {
    var links = {}, current = null;
    Array.prototype.forEach.call(rail.querySelectorAll('a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = links[e.target.id]; if (!a || a === current) return;
        if (current) current.classList.remove('on');
        a.classList.add('on'); current = a;
        rail.scrollTo({ left: a.offsetLeft - 24, behavior: RM ? 'auto' : 'smooth' });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(links).forEach(function (id) { var s = $(id); if (s) so.observe(s); });
  }

  var dock = $('dock'), heroEl = D.querySelector('.hero');
  if (dock && heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { dock.classList.toggle('show', !es[0].isIntersecting); }).observe(heroEl);
  } else if (dock) dock.classList.add('show');

  /* ---------------------------------------------------------------- hero canvas: grid, two payoff curves, drifting triangles */
  var hero = {};
  (function () {
    var cv = $('hero-cv'); if (!cv || !cv.getContext || !heroEl) return;
    var cx = cv.getContext('2d'), W = 0, Hh = 0, dpr = Math.min(2, window.devicePixelRatio || 1), P = [], raf = 0, on = true, t0 = 0, C = {};
    hero.recolor = function () {
      var light = H.getAttribute('data-theme') === 'light';
      C = light ? { grid: 'rgba(11,23,48,.05)', old: 'rgba(198,40,40,.28)', neu: 'rgba(138,102,16,.5)', tri: ['rgba(138,102,16,', 'rgba(14,116,144,'] }
                : { grid: 'rgba(215,179,92,.05)', old: 'rgba(255,90,102,.32)', neu: 'rgba(243,215,120,.55)', tri: ['rgba(243,215,120,', 'rgba(63,216,240,'] };
      if (RM) draw(performance.now());
    };
    function size() {
      var r = heroEl.getBoundingClientRect(); W = r.width; Hh = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(24, W / 48)); P = [];
      for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * Hh, s: 4 + Math.random() * 8, a: Math.random() * 6.28,
        va: (Math.random() - 0.5) * 0.012, vy: 0.12 + Math.random() * 0.32, c: Math.random() < 0.72 ? 0 : 1, o: 0.14 + Math.random() * 0.3 });
    }
    function curve(x0, x1, yTop, yBot, k, prog, color, dash) {
      cx.beginPath(); cx.setLineDash(dash || []); cx.strokeStyle = color; cx.lineWidth = 2;
      var steps = 60, last = Math.max(1, Math.round(steps * prog));
      for (var i = 0; i <= last; i++) {
        var u = i / steps, bal = 1 - (Math.pow(k, u) - 1) / (k - 1);  // amortising balance: slow at first, fast at the end
        var x = x0 + (x1 - x0) * u, y = yBot - (yBot - yTop) * bal;
        if (i === 0) cx.moveTo(x, y); else cx.lineTo(x, y);
      }
      cx.stroke(); cx.setLineDash([]);
    }
    function draw(t) {
      if (!t0) t0 = t;
      cx.clearRect(0, 0, W, Hh);
      cx.strokeStyle = C.grid; cx.lineWidth = 1; cx.beginPath();
      for (var gx = 0; gx < W; gx += 48) { cx.moveTo(gx + 0.5, 0); cx.lineTo(gx + 0.5, Hh); }
      for (var gy = 0; gy < Hh; gy += 48) { cx.moveTo(0, gy + 0.5); cx.lineTo(W, gy + 0.5); }
      cx.stroke();
      var prog = RM ? 1 : Math.min(1, (t - t0) / 2200), wide = W >= 960;
      // wide: behind the avatar stage; phone: only the lower part (the stage), away from the headline and copy
      var x0 = wide ? W * 0.5 : W * 0.04, top = Hh * (wide ? 0.2 : 0.66), bot = Hh * (wide ? 0.92 : 0.98);
      cx.globalAlpha = wide ? 1 : 0.6;
      curve(x0, W * 0.97, top, bot, 3.2, prog, C.old, [6, 6]);
      curve(x0, x0 + (W * 0.97 - x0) * 0.74, top, bot, 3.2, prog, C.neu);
      cx.globalAlpha = 1;
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!RM) { p.y -= p.vy; p.a += p.va; if (p.y < -20) { p.y = Hh + 20; p.x = Math.random() * W; } }
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = C.tri[p.c] + p.o + ')';
        cx.beginPath(); cx.moveTo(0, -p.s); cx.lineTo(p.s * 0.9, p.s * 0.7); cx.lineTo(-p.s * 0.9, p.s * 0.7); cx.closePath(); cx.fill(); cx.restore();
      }
      if (on && !RM) raf = requestAnimationFrame(draw);
    }
    hero.recolor(); size();
    window.addEventListener('resize', function () { size(); if (RM) draw(performance.now()); });
    if (RM) { draw(performance.now()); return; }
    var inView = true;
    function run() { on = inView && !D.hidden; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; run(); }).observe(heroEl);
    else run();
    D.addEventListener('visibilitychange', run);
  })();
})();
