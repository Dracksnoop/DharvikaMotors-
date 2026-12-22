/* =========================================================
   Dharvika Motors — homepage
   ========================================================= */
(() => {
  const { $, $$, esc, card, reduced, moveInd, fillRange } = window.SHOP;
  const { CARS, inr, lakh, emi, img } = window.DM;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const goTo = sel => $(sel).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const count = fn => CARS.filter(fn).length;
  const arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- Hero figures come from the live inventory ---------- */
  const cheapest = Math.min(...CARS.map(c => c.price));
  $('#heroCount').textContent = CARS.length;
  if (CARS.length) {
    $('#heroFrom').textContent = lakh(cheapest);
    $('#heroEmi').textContent = inr(Math.round(emi(cheapest) / 100) * 100);
  }

  /* ---------- Finder: buy / sell tabs ---------- */
  const tabs = [$('#tabBuy'), $('#tabSell')], panels = [$('#fBuy'), $('#fSell')];
  const pickTab = i => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
    $('#finderPop').hidden = i === 1;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pickTab(i));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (i + 1) % 2; pickTab(n); tabs[n].focus(); } });
  });

  const brands = [...new Set(CARS.map(c => c.brand))].sort((a, b) => count(c => c.brand === b) - count(c => c.brand === a) || a.localeCompare(b));
  const fbBrand = $('#fbBrand'), fbBudget = $('#fbBudget'), fbBody = $('#fbBody');
  brands.forEach(b => fbBrand.add(new Option(`${b} (${count(c => c.brand === b)})`, b)));
  const budgetOf = () => { const [a, b] = (fbBudget.value || '-').split('-'); return [+a || 0, +b || Infinity]; };
  const finderMatch = c => {
    const [lo, hi] = budgetOf();
    return (!fbBrand.value || c.brand === fbBrand.value) && (!fbBody.value || c.body === fbBody.value) && c.price >= lo && c.price <= hi;
  };
  const paintFinder = () => {
    const n = count(finderMatch);
    $('#fbCount').textContent = n;
    $('#fbGo').disabled = !n;
  };
  [fbBrand, fbBudget, fbBody].forEach(s => s.addEventListener('change', paintFinder));
  paintFinder();
  $('#fBuy').addEventListener('submit', e => {
    e.preventDefault();
    const p = new URLSearchParams(), [lo, hi] = budgetOf();
    if (fbBrand.value) p.set('brand', fbBrand.value);
    if (fbBody.value) p.set('body', fbBody.value);
    if (lo) p.set('min', lo);
    if (hi !== Infinity) p.set('max', hi);
    location.href = 'cars.html' + (p.toString() ? '?' + p : '');
  });

  // Sell tab: plate formatting, then hand the plate + brand to the sell form
  const SELL_BRANDS = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Kia', 'Toyota', 'Honda', 'MG', 'Renault', 'Skoda', 'Volkswagen', 'Nissan', 'Other'];
  SELL_BRANDS.forEach(b => $('#fsBrand').add(new Option(b, b)));
  const fsReg = $('#fsReg');
  fsReg.addEventListener('input', () => {
    const s = fsReg.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const m = s.match(/^([A-Z]{0,2})(\d{0,2})([A-Z]{0,3})(\d{0,4})/);
    fsReg.value = m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : s;
  });
  $('#fSell').addEventListener('submit', e => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (fsReg.value.trim()) p.set('reg', fsReg.value.trim());
    if ($('#fsBrand').value) p.set('brand', $('#fsBrand').value);
    location.href = 'sell.html' + (p.toString() ? '?' + p : '') + '#form';
  });

  /* ---------- Browse tiles ---------- */
  const BUDGETS = [
    ['Under ₹4 Lakh', 0, 400000], ['₹4 – 6 Lakh', 400000, 600000], ['₹6 – 8 Lakh', 600000, 800000],
    ['₹8 – 12 Lakh', 800000, 1200000], ['₹12 – 20 Lakh', 1200000, 2000000], ['Above ₹20 Lakh', 2000000, Infinity],
  ];
  const qs = (lo, hi) => [lo ? `min=${lo}` : '', hi !== Infinity ? `max=${hi}` : ''].filter(Boolean).join('&');
  const nCars = n => `${n} car${n === 1 ? '' : 's'}`;
  $('#tilesBudget').innerHTML = BUDGETS.map(([t, lo, hi]) =>
    `<a class="tile tile--budget" href="cars.html?${qs(lo, hi)}"><i></i><b>${t}</b><small>${nCars(count(c => c.price >= lo && c.price <= hi))}</small><span class="tile__go">${arrow}</span></a>`).join('');

  const BODY_ICO = {
    Hatchback: '<path d="M5 17h38M8 17c0-2.5 1.2-4 3.5-4.6L17 11l5-5c.7-.6 1.6-1 2.6-1H33c1.5 0 2.8.9 3.4 2.2L40 13c1.6.6 2.6 2 2.6 4"/><circle cx="15" cy="17.5" r="3"/><circle cx="34" cy="17.5" r="3"/>',
    Sedan: '<path d="M3 17h42M6 17c0-2 1.4-3.2 3.6-3.6L16 12l5-4.5c.8-.7 1.8-1 2.8-1h6c1.2 0 2.3.5 3 1.4L37 12l5 1c1.6.4 2.6 1.8 2.6 3.4"/><circle cx="13" cy="17.5" r="3"/><circle cx="36" cy="17.5" r="3"/>',
    SUV: '<path d="M4 17h40M6 17v-4c0-1.5 1-2.6 2.5-2.9L14 9l4-4.5c.6-.6 1.4-1 2.3-1h14c1 0 1.9.5 2.4 1.3L40 9.5c1.8.4 3 1.9 3 3.7V17"/><circle cx="14" cy="17.5" r="3.4"/><circle cx="35" cy="17.5" r="3.4"/>',
    MUV: '<path d="M4 17h40M6 17v-5c0-1.4.9-2.5 2.3-2.8L13 8l4.4-4c.6-.5 1.3-.8 2.1-.8H38c1.3 0 2.4.9 2.7 2.2L43 13v4"/><circle cx="14" cy="17.5" r="3"/><circle cx="35" cy="17.5" r="3"/>',
  };
  const BODY_NOTE = { Hatchback: 'Easy to park, cheap to run', Sedan: 'Big boot, smooth highway ride', SUV: 'High seat, rough-road ready', MUV: '7 seats for the whole family' };
  $('#tilesBody').innerHTML = Object.keys(BODY_ICO).map(b =>
    `<a class="tile tile--body" href="cars.html?body=${b}"><svg class="body-ico" viewBox="0 0 48 24">${BODY_ICO[b]}</svg><b>${b === 'MUV' ? 'MUV / 7-seater' : b}</b><small>${nCars(count(c => c.body === b))} · ${BODY_NOTE[b]}</small><span class="tile__go">${arrow}</span></a>`).join('') +
    `<a class="tile tile--body" href="cars.html?gear=Automatic"><svg class="body-ico" viewBox="0 0 48 24"><circle cx="24" cy="12" r="9"/><path d="M24 3v4M24 17v4M15 12h4M29 12h4M24 12l4-4"/></svg><b>Automatic</b><small>${nCars(count(c => c.gear === 'Automatic'))} · No clutch in city traffic</small><span class="tile__go">${arrow}</span></a>`;

  $('#brands').innerHTML = brands.map(b => {
    const pic = CARS.find(c => c.brand === b);
    return `<a class="tile tile--brand" href="cars.html?brand=${encodeURIComponent(b)}"><img src="${img(pic.id)}" alt="" loading="lazy" /><div><b>${esc(b)}</b><small>${nCars(count(c => c.brand === b))} · from ${lakh(Math.min(...CARS.filter(c => c.brand === b).map(c => c.price)))}</small></div></a>`;
  }).join('');

  const FUEL_ICO = {
    pump: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 8h4M14 9h2.5A1.5 1.5 0 0 1 18 10.5V17a1.5 1.5 0 0 0 3 0V8.5L18 5"/>',
    drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
    cng: '<rect x="7" y="6" width="10" height="15" rx="4"/><path d="M10 6V3h4v3M7 12h10"/>',
    auto: '<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M10 8h4M10 12h4M10 16h4"/>',
    gear: '<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/>',
  };
  const FUELS = [
    ['Petrol', 'pump', 'fuel=Petrol', c => c.fuel === 'Petrol'], ['Diesel', 'drop', 'fuel=Diesel', c => c.fuel === 'Diesel'],
    ['CNG', 'cng', 'fuel=CNG', c => c.fuel === 'CNG'], ['Automatic', 'auto', 'gear=Automatic', c => c.gear === 'Automatic'], ['Manual', 'gear', 'gear=Manual', c => c.gear === 'Manual'],
  ];
  $('#tilesFuel').innerHTML = FUELS.map(([t, ic, q, fn]) =>
    `<a class="tile tile--fuel" href="cars.html?${q}"><span class="f-ico"><svg viewBox="0 0 24 24">${FUEL_ICO[ic]}</svg></span><b>${t}</b><small>${nCars(count(fn))}</small><span class="tile__go">${arrow}</span></a>`).join('');

  const bTabs = $$('#browseTabs button');
  bTabs.forEach(b => b.addEventListener('click', () => {
    bTabs.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    $$('[data-panel]').forEach(p => (p.hidden = p.dataset.panel !== b.dataset.p));
  }));

  /* ---------- Featured cars with tabs ---------- */
  const FEAT = [
    ['Recommended', () => true, 'cars.html', 'cars'],
    ['Under ₹5 Lakh', c => c.price <= 500000, 'cars.html?max=500000', 'cars under ₹5 Lakh'],
    ['SUVs under ₹10 Lakh', c => c.body === 'SUV' && c.price <= 1000000, 'cars.html?body=SUV&max=1000000', 'SUVs under ₹10 Lakh'],
    ['Family 7-seaters', c => c.seats >= 7, 'cars.html?seats=7', '7-seaters'],
    ['Automatic', c => c.gear === 'Automatic', 'cars.html?gear=Automatic', 'automatic cars'],
    ['Newest models', c => c.year >= 2022, 'cars.html?year=2022&sort=year-desc', 'cars from 2022 or newer'],
  ];
  $('#invTotal').textContent = CARS.length;
  $('#featTabs').innerHTML = FEAT.map(([t, fn], i) => `<button type="button" role="tab" aria-selected="${!i}" class="${i ? '' : 'is-on'}" data-i="${i}">${t}<small>${count(fn)}</small></button>`).join('');
  const carsEl = $('#cars');
  const showFeat = i => {
    const [, fn, href, label] = FEAT[i];
    const list = CARS.filter(fn);
    carsEl.innerHTML = list.slice(0, 8).map((c, k) => card(c, k)).join('');
    $$('#featTabs button').forEach(b => { const on = +b.dataset.i === i; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    const more = $('#featMore');
    more.href = href;
    more.textContent = `See all ${list.length} ${label}`;
  };
  $('#featTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showFeat(+b.dataset.i); });
  showFeat(0);

  /* ---------- How it works ---------- */
  const STEPS = {
    buy: {
      note: 'Average time from first visit to driving home: <b>2 days</b>.',
      items: [
        ['Choose', `Browse ${CARS.length} inspected cars online, or tell us what you need and we'll shortlist three.`, 'Day 0'],
        ['Test drive', 'At our showroom or at your door. Take it to your own mechanic too — we encourage it.', 'Day 1'],
        ['Paperwork, done', 'Loan, insurance and RC transfer in one sitting. Fixed price, no back-and-forth.', '30 min'],
        ['Drive home', 'With a 1-year engine warranty, and seven days to return it if it isn\'t right (under 300 km).', 'Day 2'],
      ],
    },
    sell: {
      note: 'Average time from first call to money in your bank: <b>26 hours</b>.',
      items: [
        ['Share details', 'Fill the short form or send us a WhatsApp. An evaluator calls back within 30 minutes.', '2 min'],
        ['Free inspection', 'We come to you — home, office, wherever — and finish in about 45 minutes.', '45 min'],
        ['Firm offer', 'A written offer, valid for seven days. No surprise deductions later.', 'Same day'],
        ['Get paid', 'Money in your account within the hour. We close your loan and transfer the RC.', '1 hour'],
      ],
    },
  };
  const stepsEl = $('#steps'), howNote = $('#howNote');
  const renderSteps = (mode, animate) => {
    stepsEl.innerHTML = STEPS[mode].items.map((s, i) => `
      <li class="step${animate ? ' is-out' : ''}" style="transition-delay:${i * 60}ms">
        <span class="step__n">${i + 1}</span>
        <h3>${s[0]}</h3><p>${s[1]}</p>
        <span class="step__t">${s[2]}</span>
      </li>`).join('');
    howNote.innerHTML = STEPS[mode].note;
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => $$('.step', stepsEl).forEach(s => s.classList.remove('is-out'))));
  };
  renderSteps('buy', false);
  $$('#howToggle button').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    $$('#howToggle button').forEach(x => x.classList.toggle('is-active', x === b));
    moveInd($('#howToggle'));
    renderSteps(b.dataset.mode, !reduced);
  }));

  /* ---------- Dharvika Assured: inspection categories ---------- */
  const CHECKS = [
    { k: 'engine', n: 48, t: 'Engine & transmission', d: 'Cold start, compression, leaks, gearbox shift quality and an OBD scan for stored faults.' },
    { k: 'body', n: 42, t: 'Body & paint', d: 'Paint-depth gauge on every panel to catch repaints, plus accident and flood markers.' },
    { k: 'elec', n: 36, t: 'Electricals', d: 'Battery health, every switch and sensor, infotainment and parking cameras.' },
    { k: 'susp', n: 31, t: 'Suspension & steering', d: 'Bushes, shocks and alignment, then a 12 km road test on mixed surfaces.' },
    { k: 'interior', n: 29, t: 'Interior & comfort', d: 'AC performance, upholstery, odour check, airbags and every seatbelt.' },
    { k: 'tyres', n: 26, t: 'Tyres & brakes', d: 'Tread depth on all four, tyre age, pad and disc wear, ABS function.' },
  ];
  const catsEl = $('#cats');
  catsEl.innerHTML = CHECKS.map((c, i) => `
    <button class="cat${i ? '' : ' is-active'}" type="button" data-k="${c.k}" aria-pressed="${!i}">
      <span class="cat__n">${c.n}</span>
      <span class="cat__t">${c.t}</span>
      <span class="cat__bar"><i style="--w:${(c.n / 48) * 100}%"></i></span>
    </button>`).join('');
  catsEl.addEventListener('click', e => {
    const b = e.target.closest('.cat'); if (!b) return;
    const c = CHECKS.find(x => x.k === b.dataset.k);
    $$('.cat', catsEl).forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    $('#tipN').textContent = c.n; $('#tipT').textContent = c.t; $('#tipD').textContent = c.d;
  });

  /* ---------- Number tween ---------- */
  const tweens = new WeakMap();
  function tweenText(el, to, fmt, dur = 700) {
    const from = tweens.get(el)?.value ?? 0;
    cancelAnimationFrame(tweens.get(el)?.raf);
    const t0 = performance.now(), d = reduced ? 1 : dur;
    const rec = { value: from, raf: 0 };
    tweens.set(el, rec);
    (function tick(now) {
      const p = clamp((now - t0) / d), e = 1 - Math.pow(1 - p, 3);
      rec.value = from + (to - from) * e;
      el.textContent = fmt(rec.value);
      if (p < 1) rec.raf = requestAnimationFrame(tick);
    })(t0);
  }
  const inrK = v => inr(Math.round(v / 1000) * 1000);

  /* ---------- Valuation ---------- */
  const vBrand = $('#vBrand'), vYear = $('#vYear'), vKm = $('#vKm'), vCond = $('#vCond');
  function valuate() {
    const base = +vBrand.value, year = +vYear.value, km = +vKm.value;
    const cond = +$('.is-active', vCond).dataset.v;
    const age = Math.max(0, 2026 - year);
    const rate = base > 5e6 ? 0.875 : 0.93;
    let v = base * 0.92 * Math.pow(rate, age);
    v *= 1 - Math.min(km / 200000, 1) * 0.28;
    v *= cond;
    const round = n => Math.round(n / 5000) * 5000;
    const pct = clamp(v / base);
    $('#vYearOut').textContent = year;
    $('#vKmOut').textContent = km.toLocaleString('en-IN') + ' km';
    $('#vPct').textContent = Math.round(pct * 100) + '%';
    $('#vMeter').style.setProperty('--v', pct * 100 + '%');
    fillRange(vYear); fillRange(vKm);
    tweenText($('#vLow'), round(v * 0.96), inrK);
    tweenText($('#vHigh'), round(v * 1.04), inrK);
  }
  [vBrand, vYear, vKm].forEach(el => el.addEventListener('input', valuate));
  $$('button', vCond).forEach(b => b.addEventListener('click', () => {
    $$('button', vCond).forEach(x => x.classList.toggle('is-active', x === b));
    moveInd(vCond); valuate();
  }));
  valuate();

  /* ---------- EMI calculator ---------- */
  const eP = $('#eP'), eD = $('#eD'), eR = $('#eR'), eT = $('#eT');
  function calcEmi() {
    const price = +eP.value, down = +eD.value / 100, rate = +eR.value, n = +$('.is-active', eT).dataset.v;
    const P = price * (1 - down), r = rate / 1200;
    const m = r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n;
    const total = m * n, interest = total - P;
    $('#ePOut').textContent = inr(price);
    $('#eDOut').textContent = `${eD.value}% · ${inr(price * down)}`;
    $('#eROut').textContent = `${rate}%`;
    [eP, eD, eR].forEach(fillRange);
    tweenText($('#eEmi'), m, v => inr(Math.round(v / 10) * 10), 500);
    tweenText($('#eLoan'), P, inrK, 500);
    tweenText($('#eInt'), interest, inrK, 500);
    tweenText($('#eTot'), total, inrK, 500);
    $('#donutInt').style.strokeDashoffset = 100 - (total ? (interest / total) * 100 : 0);
  }
  [eP, eD, eR].forEach(el => el.addEventListener('input', calcEmi));
  $$('button', eT).forEach(b => b.addEventListener('click', () => {
    $$('button', eT).forEach(x => x.classList.toggle('is-active', x === b));
    moveInd(eT); calcEmi();
  }));
  calcEmi();

  /* ---------- Counters ---------- */
  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1400;
    (function tick(now) {
      const p = clamp((now - t0) / dur), v = to * (1 - Math.pow(1 - p, 4));
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN')) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  };
  if (!reduced) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { countUp(en.target); io.unobserve(en.target); } }), { threshold: 0.6 });
    $$('.count').forEach(el => io.observe(el));
  }

  /* ---------- Test drive form ---------- */
  const td = $('#tdForm'), tdCar = $('#tdCar');
  function bookTestDrive(label) {
    tdCar.value = label;
    td.classList.remove('is-done');
    goTo('#visit');
    setTimeout(() => td.classList.add('td-flash'), 600);
    setTimeout(() => td.classList.remove('td-flash'), 1800);
  }
  $('#emiCta').addEventListener('click', e => { e.preventDefault(); bookTestDrive(`Finance enquiry — car around ${inr(+eP.value)}`); });

  function validate(scope, errEl) {
    let firstBad = null, msg = '';
    $$('.in', scope).forEach(wrap => {
      const ctrls = $$('input, select', wrap).filter(c => c.required);
      if (!ctrls.length) return;
      let ok = true;
      ctrls.forEach(c => {
        if (!c.value.trim()) ok = false;
        else if (c.pattern && !new RegExp(`^(?:${c.pattern})$`).test(c.value)) { ok = false; msg = msg || 'Enter a valid 10-digit mobile number.'; }
      });
      wrap.classList.toggle('is-invalid', !ok);
      if (!ok && !firstBad) firstBad = wrap;
    });
    errEl.textContent = firstBad ? (msg || 'Please fill in the highlighted fields.') : '';
    if (firstBad) { const f = $('input, select', firstBad); f && f.focus({ preventScroll: true }); }
    return !firstBad;
  }
  $$('.in', td).forEach(w => ['input', 'change'].forEach(ev => w.addEventListener(ev, () => w.classList.remove('is-invalid'))));
  $('input[name="mobile"]', td).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });

  const tdDate = $('#tdDate');
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  tdDate.min = today.toISOString().slice(0, 10);
  td.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validate(td, $('#tdErr'))) return;
    const data = Object.fromEntries(new FormData(td));
    delete data.website;
    const btn = $('button[type="submit"]', td);
    SHOP.busy(btn, true);
    try {
      const { ref } = await SHOP.sendLead('test-drive', { ...data, car: data.car || 'Any car — help me choose' }, td);
      const when = new Date(data.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#tdMsg').textContent = `${data.slot} on ${when} · ${data.where}. We'll call you on +91 ${data.mobile} to confirm. Ref ${ref}.`;
      td.classList.add('is-done');
      setTimeout(() => td.reset(), 400);
    } catch (err) {
      $('#tdErr').textContent = SHOP.leadFail;
    }
    SHOP.busy(btn, false);
  });
  $('#tdAgain').addEventListener('click', () => td.classList.remove('is-done'));
})();

/* =========================================================
   Christmas week: a few seconds of snowfall when the homepage opens.
   Runs from 20 December to 1 January only, never for visitors who have
   asked their device for less motion, and never more than once per visit.
   ========================================================= */
(() => {
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const festive = (m === 11 && d >= 20) || (m === 0 && d <= 1);
  const force = /[?&]snow=1\b/.test(location.search); // preview any time: index.html?snow=1
  if (!(festive || force)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (!force && sessionStorage.getItem('dm-snow')) return; sessionStorage.setItem('dm-snow', '1'); } catch (e) { /* private mode: just snow */ }

  const FALL = 5200;          // ms of fresh snow
  const FADE = 1300;          // ms to fade out after that
  const phone = innerWidth < 720;
  const DPR = Math.min(devicePixelRatio || 1, 2);

  const cv = document.createElement('canvas');
  cv.className = 'snow';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  size();
  addEventListener('resize', size);

  // Pre-drawn sprites: a soft round flake and a six-armed crystal. A faint blue
  // edge keeps them visible over the white parts of the page too.
  function sprite(r, crystal) {
    const c = document.createElement('canvas'), pad = 4, n = (r + pad) * 2;
    c.width = c.height = n * DPR;
    const g = c.getContext('2d');
    g.scale(DPR, DPR);
    g.translate(n / 2, n / 2);
    g.shadowColor = 'rgba(60, 90, 140, .45)';
    g.shadowBlur = 3;
    if (crystal) {
      g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = Math.max(1.1, r / 7);
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -r);
        g.moveTo(0, -r * .55); g.lineTo(-r * .28, -r * .8);
        g.moveTo(0, -r * .55); g.lineTo(r * .28, -r * .8);
        g.stroke();
      }
    } else {
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(.6, 'rgba(255,255,255,.9)');
      grad.addColorStop(1, 'rgba(235,242,255,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    }
    return { c, n };
  }
  const DOTS = [2, 3, 4, 5.5].map(r => sprite(r, false));
  const STARS = [7, 9, 12].map(r => sprite(r, true));

  const rand = (a, b) => a + Math.random() * (b - a);
  const MAX = phone ? 95 : 210;
  function flake(top) {
    const crystal = Math.random() < .16;
    const z = Math.random();                      // depth: near flakes are bigger, faster, sharper
    const sp = crystal ? STARS[Math.floor(z * STARS.length)] : DOTS[Math.floor(z * DOTS.length)];
    return {
      sp, x: rand(-20, W + 20), y: top ? rand(-H * .6, H * .25) : rand(-30, -10),
      vy: rand(38, 70) + z * 70, vx: rand(-12, 12),
      sway: rand(10, 30), phase: rand(0, Math.PI * 2), freq: rand(.6, 1.4),
      rot: rand(0, Math.PI), vr: crystal ? rand(-1.2, 1.2) : 0,
      a: .55 + z * .45,
    };
  }
  const flakes = Array.from({ length: MAX }, () => flake(true));

  let t0 = 0, last = 0, raf = 0, wind = 0;
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const age = t - t0;
    if (age > FALL + FADE) return stop();
    wind = Math.sin(age / 1700) * 18;              // a gentle gust that comes and goes
    const fade = age < 400 ? age / 400 : age > FALL ? 1 - (age - FALL) / FADE : 1;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.phase += f.freq * dt;
      f.x += (f.vx + wind) * dt + Math.cos(f.phase) * f.sway * dt;
      f.rot += f.vr * dt;
      if (f.y > H + 20 || f.x < -40 || f.x > W + 40) {
        if (age < FALL - 1500) Object.assign(f, flake(false)); else continue; // stop topping up near the end
      }
      ctx.globalAlpha = f.a * fade;
      const h = f.sp.n / 2;
      if (f.vr) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.drawImage(f.sp.c, -h, -h, f.sp.n, f.sp.n);
        ctx.restore();
      } else ctx.drawImage(f.sp.c, f.x - h, f.y - h, f.sp.n, f.sp.n);
    }
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener('resize', size);
    cv.remove();
  }
  // If the tab is in the background when the page opens, save the snow for when it's seen.
  const go = () => { t0 = last = performance.now(); raf = requestAnimationFrame(frame); };
  if (document.hidden) document.addEventListener('visibilitychange', function once() {
    if (!document.hidden) { document.removeEventListener('visibilitychange', once); go(); }
  }); else go();
})();
