/* =========================================================
   Dharvika Motors — Homepage interactions
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const goTo = sel => $(sel).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const WA_NUMBER = '919800012345'; // replace with the real WhatsApp business number

  /* ---------- Data ---------- */
  const img = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;
  const CARS = [
    { brand: 'Land Rover', name: 'Range Rover Sport', variant: '3.0 HSE Dynamic', year: 2020, km: 38200, fuel: 'Diesel', gear: 'Auto', owner: '1st owner', reg: 'RJ-14', price: 8950000, cat: ['suv', 'luxury'], img: '1563720223185-11003d516935', tag: 'New arrival' },
    { brand: 'Audi', name: 'Audi Q5', variant: '45 TFSI Technology', year: 2021, km: 24800, fuel: 'Petrol', gear: 'Auto', owner: '1st owner', reg: 'GJ-01', price: 4190000, cat: ['suv', 'luxury'], img: '1517524008697-84bbe3c3fd98' },
    { brand: 'BMW', name: 'BMW 5 Series', variant: '520d M Sport', year: 2020, km: 46500, fuel: 'Diesel', gear: 'Auto', owner: '1st owner', reg: 'MH-12', price: 4475000, cat: ['sedan', 'luxury'], img: '1546614042-7df3c24c9e5d' },
    { brand: 'Hyundai', name: 'Hyundai Verna', variant: '1.5 SX(O) IVT', year: 2021, km: 31000, fuel: 'Petrol', gear: 'CVT', owner: '1st owner', reg: 'RJ-14', price: 1140000, cat: ['sedan'], img: '1619767886558-efdc259cde1a', tag: 'Price drop' },
    { brand: 'Volkswagen', name: 'Volkswagen Polo', variant: 'GT TSI', year: 2019, km: 52300, fuel: 'Petrol', gear: 'DSG', owner: '2nd owner', reg: 'GJ-05', price: 695000, cat: ['hatch'], img: '1541899481282-d53bffe3c35d' },
    { brand: 'Honda', name: 'Honda CR-V', variant: '2.0 AWD', year: 2019, km: 41000, fuel: 'Petrol', gear: 'CVT', owner: '1st owner', reg: 'MH-14', price: 2250000, cat: ['suv'], img: '1519641471654-76ce0107ad1b' },
    { brand: 'Mercedes-Benz', name: 'Mercedes-AMG G 63', variant: '4MATIC', year: 2019, km: 18900, fuel: 'Petrol', gear: 'Auto', owner: '1st owner', reg: 'RJ-45', price: 18500000, cat: ['suv', 'luxury'], img: '1520031441872-265e4ff70366', tag: 'Rare find' },
    { brand: 'BMW', name: 'BMW 4 Series', variant: '430i Coupé M Sport', year: 2019, km: 27400, fuel: 'Petrol', gear: 'Auto', owner: '1st owner', reg: 'MH-12', price: 4990000, cat: ['luxury'], img: '1502877338535-766e1452684a' },
  ];

  // Stock counts per brand (all 342 cars), shown in the brand strip
  const BRANDS = [
    ['Maruti Suzuki', 64], ['Hyundai', 58], ['Mahindra', 41], ['Tata', 33], ['Kia', 27], ['Toyota', 24],
    ['Honda', 22], ['Volkswagen', 15], ['Skoda', 12], ['MG', 11], ['BMW', 10], ['Mercedes-Benz', 9],
    ['Audi', 8], ['Land Rover', 5], ['Jeep', 3],
  ];

  const SELL_BRANDS = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Kia', 'Toyota', 'Honda', 'Volkswagen', 'Skoda', 'MG', 'Renault', 'Nissan', 'Ford', 'Jeep', 'Citroën', 'BYD', 'Isuzu', 'Force Motors', 'BMW', 'Mercedes-Benz', 'Audi', 'Land Rover', 'Jaguar', 'Volvo', 'Lexus', 'Mini', 'Porsche', 'Other'];

  const STEPS = {
    buy: {
      note: 'Average time from first visit to driving home: <b>2 days</b>.',
      items: [
        ['Choose', 'Browse 342 inspected cars online, or tell us what you need and we\'ll shortlist three.', 'Day 0'],
        ['Test drive', 'At our showroom or at your door. Take it to your own mechanic too — we encourage it.', 'Day 1'],
        ['Paperwork, done', 'Loan, insurance and RC transfer in one sitting. Fixed price, no back-and-forth.', '30 min'],
        ['Drive home', 'With a 1-year engine warranty and seven days to return it, no questions asked.', 'Day 2'],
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

  const CHECKS = [
    { k: 'engine', n: 48, t: 'Engine & transmission', d: 'Cold start, compression, leaks, gearbox shift quality and an OBD scan for stored faults.' },
    { k: 'body', n: 42, t: 'Body & paint', d: 'Paint-depth gauge on every panel to catch repaints, plus accident and flood markers.' },
    { k: 'elec', n: 36, t: 'Electricals', d: 'Battery health, every switch and sensor, infotainment and parking cameras.' },
    { k: 'susp', n: 31, t: 'Suspension & steering', d: 'Bushes, shocks and alignment, then a 12 km road test on mixed surfaces.' },
    { k: 'interior', n: 29, t: 'Interior & comfort', d: 'AC performance, upholstery, odour check, airbags and every seatbelt.' },
    { k: 'tyres', n: 26, t: 'Tyres & brakes', d: 'Tread depth on all four, tyre age, pad and disc wear, ABS function.' },
  ];

  /* ---------- Split text into masked words ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    const nodes = [...el.childNodes];
    el.textContent = '';
    let i = 0;
    const wrap = node => {
      const w = document.createElement('span'); w.className = 'w';
      const wi = document.createElement('span'); wi.className = 'wi';
      wi.style.setProperty('--i', i++);
      wi.appendChild(node); w.appendChild(wi);
      return w;
    };
    nodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) el.appendChild(document.createTextNode(' '));
          else el.appendChild(wrap(document.createTextNode(t)));
        });
      } else if (n.nodeName === 'BR') {
        el.appendChild(n);
      } else {
        el.appendChild(wrap(n));
      }
    });
  }
  $$('[data-split]').forEach(splitWords);
  $$('.quote blockquote').forEach(splitWords);

  /* ---------- Sliding indicators (tabs, toggles, segments) ---------- */
  function moveInd(group, btn) {
    const ind = group.querySelector('[class$="__ind"]');
    if (!ind || !btn) return;
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.transform = `translateX(${btn.offsetLeft}px)`;
  }
  const indGroups = () => [$('#filters'), $('#howToggle'), $('#vCond'), $('#eT')];
  const refreshInds = () => indGroups().forEach(g => g && moveInd(g, g.querySelector('.is-active')));
  addEventListener('resize', refreshInds);
  if (document.fonts) document.fonts.ready.then(refreshInds);

  /* ---------- Loader ---------- */
  const loader = $('#loader');
  document.body.classList.add('is-loading');
  function runLoader(done) {
    const num = $('#loaderNum'), bar = $('#loaderBar');
    const dur = reduced ? 200 : 1500;
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    (function tick(now) {
      const p = clamp((now - t0) / dur);
      const e = ease(p);
      num.textContent = Math.round(e * 100);
      bar.style.transform = `scaleX(${e})`;
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(done, reduced ? 0 : 250);
    })(t0);
  }

  /* ---------- Reveal on scroll ---------- */
  function startReveals() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal], [data-split], .cats, .footer__word').forEach(el => io.observe(el));

    const countIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        countUp(en.target);
        countIO.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    $$('.count').forEach(el => countIO.observe(el));
  }

  runLoader(() => {
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    startReveals();
    refreshInds();
    setTimeout(() => loader.remove(), 1200);
  });

  /* ---------- Counters ---------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const dur = reduced ? 1 : 1800, t0 = performance.now();
    (function tick(now) {
      const p = clamp((now - t0) / dur);
      const v = to * (1 - Math.pow(1 - p, 4));
      el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN')) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- Nav ---------- */
  const nav = $('#nav'), progress = $('#progress');
  let lastY = scrollY;
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', false);
  }));

  /* ---------- Inventory ---------- */
  const carsEl = $('#cars');
  const emiFor = p => {
    const P = p * 0.9, r = 0.105 / 12, n = 60;
    return P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  };
  const short = p => p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Cr` : `₹${+(p / 1e5).toFixed(2)} L`;
  const check = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>';
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  const arrow = '<svg viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg>';

  carsEl.innerHTML = CARS.map((c, i) => `
    <article class="car pre" data-i="${i}" style="transition-delay:${(i % 4) * 80}ms" tabindex="0" aria-label="${c.year} ${c.name}, ${short(c.price)}. Book a test drive">
      <div class="car__media">
        <img src="${img(c.img)}" alt="${c.year} ${c.name} ${c.variant}" loading="lazy" />
        <span class="badge mono">${check} 212 / 212 passed</span>
        ${c.tag ? `<span class="badge badge--new mono">${c.tag}</span>` : ''}
        <button class="fav" type="button" aria-label="Save ${c.name}" aria-pressed="false">${heart}</button>
      </div>
      <div class="car__body">
        <h3 class="car__name">${c.name}</h3>
        <p class="car__variant">${c.variant}</p>
        <div class="car__meta mono"><span>${c.owner}</span><span>${c.reg}</span></div>
        <dl class="specs mono">
          <div><dt>Year</dt><dd>${c.year}</dd></div>
          <div><dt>KM</dt><dd>${c.km.toLocaleString('en-IN')}</dd></div>
          <div><dt>Fuel</dt><dd>${c.fuel}</dd></div>
          <div><dt>Gear</dt><dd>${c.gear}</dd></div>
        </dl>
        <div class="car__foot">
          <div>
            <strong class="price">${short(c.price)}</strong>
            <span class="emi mono">EMI from ${inr(Math.round(emiFor(c.price) / 100) * 100)}/mo</span>
          </div>
          <span class="car__go" aria-hidden="true">${arrow}</span>
        </div>
      </div>
    </article>`).join('');

  const cardEls = $$('.car');
  const cardIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.remove('pre');
      setTimeout(() => (en.target.style.transitionDelay = ''), 900);
      cardIO.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  cardEls.forEach(c => cardIO.observe(c));

  $$('.fav').forEach(f => f.addEventListener('click', e => {
    e.stopPropagation();
    const on = f.classList.toggle('is-on');
    f.setAttribute('aria-pressed', on);
  }));

  // Clicking a car pre-fills the test-drive form
  const tdCar = $('#tdCar');
  function bookTestDrive(label) {
    tdCar.value = label;
    goTo('#visit');
    const form = $('#tdForm');
    form.classList.remove('is-done');
    setTimeout(() => { tdCar.parentElement.classList.add('td-flash'); }, 700);
    setTimeout(() => { tdCar.parentElement.classList.remove('td-flash'); }, 2000);
  }
  cardEls.forEach(el => {
    const c = CARS[+el.dataset.i];
    const go = () => bookTestDrive(`${c.year} ${c.name} ${c.variant}`);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
  $$('.js-testdrive').forEach(a => a.addEventListener('click', e => { e.preventDefault(); bookTestDrive(a.dataset.car); }));

  // Filters: body type + budget + brand + text query
  const state = { body: 'all', budget: 'all', brand: null, q: '' };
  const inBudget = (p, b) => b === 'all' || (b === 'u10' && p < 1e6) || (b === '10-25' && p >= 1e6 && p < 2.5e6) ||
    (b === '25-50' && p >= 2.5e6 && p < 5e6) || (b === '50+' && p >= 5e6);
  let filterTimer;

  function applyFilters() {
    const q = state.q.trim().toLowerCase();
    $$('#filters button').forEach(x => x.classList.toggle('is-active', x.dataset.filter === state.body));
    moveInd($('#filters'), $('#filters .is-active'));
    $$('#budget button').forEach(x => x.classList.toggle('is-active', x.dataset.budget === state.budget));
    $$('.brand-chip').forEach(x => x.classList.toggle('is-active', x.dataset.brand === state.brand));

    const labels = [];
    if (state.brand) labels.push(state.brand);
    if (q) labels.push(`“${state.q.trim()}”`);
    $('#activeFilter').hidden = !labels.length;
    $('#activeFilterText').textContent = labels.length ? 'Showing: ' + labels.join(' · ') : '';

    cardEls.forEach(c => { c.classList.remove('pre'); c.classList.add('is-out'); });
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      let k = 0;
      cardEls.forEach(el => {
        const c = CARS[+el.dataset.i];
        const show = (state.body === 'all' || c.cat.includes(state.body)) && inBudget(c.price, state.budget) &&
          (!state.brand || c.brand === state.brand) &&
          (!q || `${c.brand} ${c.name} ${c.variant}`.toLowerCase().includes(q));
        el.classList.toggle('is-hidden', !show);
        if (show) { const d = k++ * 70; setTimeout(() => el.classList.remove('is-out'), 30 + d); }
      });
      $('#carsEmpty').hidden = k > 0;
    }, reduced ? 0 : 360);
  }
  $$('#filters button').forEach(b => b.addEventListener('click', () => { state.body = b.dataset.filter; applyFilters(); }));
  $$('#budget button').forEach(b => b.addEventListener('click', () => { state.budget = b.dataset.budget; applyFilters(); }));
  $('#clearFilter').addEventListener('click', () => { state.brand = null; state.q = ''; applyFilters(); });

  // Brand strip
  $('#brands').innerHTML = BRANDS.map(([b, n]) => `<button type="button" class="brand-chip" data-brand="${b}">${b}<sup>${n}</sup></button>`).join('');
  const pickBrand = b => {
    state.brand = state.brand === b ? null : b;
    state.body = 'all'; state.budget = 'all'; state.q = '';
    applyFilters();
    goTo('#inventory');
  };
  $$('.brand-chip').forEach(c => c.addEventListener('click', () => pickBrand(c.dataset.brand)));
  $$('[data-brand]:not(.brand-chip)').forEach(a => a.addEventListener('click', e => { e.preventDefault(); state.brand = null; pickBrand(a.dataset.brand); }));
  $$('[data-jump]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    Object.assign(state, { body: a.dataset.jump, budget: 'all', brand: null, q: '' });
    applyFilters(); goTo('#inventory');
  }));

  /* ---------- Hero gallery ---------- */
  const HERO = [
    { name: 'Porsche Panamera 4', spec: '2019 · 31,400 km · Petrol · ₹1.12 Cr', car: '2019 Porsche Panamera 4' },
    { name: 'Range Rover Sport HSE', spec: '2020 · 38,200 km · Diesel · ₹89.5 L', car: '2020 Range Rover Sport 3.0 HSE Dynamic' },
    { name: 'BMW 520d M Sport', spec: '2020 · 46,500 km · Diesel · ₹44.75 L', car: '2020 BMW 5 Series 520d M Sport' },
    { name: 'Mercedes-AMG G 63', spec: '2019 · 18,900 km · Petrol · ₹1.85 Cr', car: '2019 Mercedes-AMG G 63 4MATIC' },
    { name: 'Audi RS 7 Sportback', spec: '2021 · 22,600 km · Petrol · ₹1.24 Cr', car: '2021 Audi RS 7 Sportback' },
  ];
  const hero = $('#hero'), slides = $$('.slide', hero), thumbs = $$('.thumb', hero), heroNow = $('#heroNow');
  let slideIdx = 0, swapTimer;
  function showSlide(n) {
    n = (n + slides.length) % slides.length;
    if (n === slideIdx) return;
    slideIdx = n;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === n));
    thumbs.forEach((t, i) => t.classList.toggle('is-active', i === n));
    heroNow.classList.add('is-swapping');
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      const d = HERO[n];
      $('#nowIdx').textContent = String(n + 1).padStart(2, '0');
      $('#nowName').textContent = d.name;
      $('#nowSpec').textContent = d.spec;
      $('#nowLink').dataset.car = d.car;
      heroNow.classList.remove('is-swapping');
    }, 380);
    // keep the active thumb visible on narrow screens
    const strip = $('#thumbs');
    if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: thumbs[n].offsetLeft - 20, behavior: 'smooth' });
  }
  thumbs.forEach((t, i) => t.addEventListener('click', () => showSlide(i)));
  // Auto-advance when the active thumb's progress bar finishes (skipped for reduced motion)
  if (!reduced) $('#thumbs').addEventListener('animationend', e => {
    if (e.target.classList.contains('thumb__bar')) showSlide(slideIdx + 1);
  });
  $('#thumbs').addEventListener('mouseenter', () => hero.classList.add('is-paused'));
  $('#thumbs').addEventListener('mouseleave', () => hero.classList.remove('is-paused'));
  document.addEventListener('visibilitychange', () => hero.classList.toggle('is-paused', document.hidden));
  // swipe on touch screens
  let touchX = null;
  hero.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && !e.target.closest('#thumbs')) showSlide(slideIdx + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  $('#fReg').addEventListener('input', e => {
    const el = e.target, p = el.selectionStart; el.value = el.value.toUpperCase(); el.setSelectionRange(p, p);
  });

  /* ---------- Custom cursor over cars ---------- */
  if (finePointer && !reduced) {
    const cur = $('#cursor');
    let x = -200, y = -200, tx = -200, ty = -200, s = 0, ts = 0;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    carsEl.addEventListener('mouseover', e => {
      ts = e.target.closest('.fav') ? 0 : e.target.closest('.car') ? 1 : 0;
    });
    carsEl.addEventListener('mouseleave', () => (ts = 0));
    (function loop() {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2; s += (ts - s) * 0.18;
      cur.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s.toFixed(3)})`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.3}px)`;
      });
      el.addEventListener('mouseleave', () => (el.style.transform = ''));
    });
  }

  /* ---------- How it works ---------- */
  const stepsEl = $('#steps'), howNote = $('#howNote');
  const renderSteps = (mode, animateIn = true) => {
    stepsEl.innerHTML = STEPS[mode].items.map((s, i) => `
      <li class="step is-out" style="transition-delay:${i * 80}ms">
        <span class="step__n">0${i + 1}</span>
        <div><h3>${s[0]}</h3><p>${s[1]}</p></div>
        <span class="step__t mono">${s[2]}</span>
      </li>`).join('');
    howNote.innerHTML = STEPS[mode].note;
    if (!animateIn) return;
    requestAnimationFrame(() => requestAnimationFrame(() =>
      $$('.step', stepsEl).forEach(s => s.classList.remove('is-out'))));
  };
  renderSteps('buy', false);
  new IntersectionObserver((en, o) => {
    if (en[0].isIntersecting) { $$('.step', stepsEl).forEach(s => s.classList.remove('is-out')); o.disconnect(); }
  }, { threshold: 0.2 }).observe(stepsEl);

  $$('#howToggle button').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    $$('#howToggle button').forEach(x => x.classList.toggle('is-active', x === b));
    moveInd($('#howToggle'), b);
    $$('.step', stepsEl).forEach((s, i) => { s.style.transitionDelay = i * 40 + 'ms'; s.classList.add('is-out'); });
    setTimeout(() => renderSteps(b.dataset.mode), reduced ? 0 : 420);
  }));

  /* ---------- Inspection blueprint ---------- */
  const stage = $('#stage'), tip = $('#tip');
  const bps = $$('.bp, .bp-text', stage);
  const catsEl = $('#cats');
  catsEl.innerHTML = CHECKS.map((c, i) => `
    <button class="cat" type="button" data-k="${c.k}" style="--d:${i * 0.1}s">
      <span class="cat__n">${c.n}</span>
      <span class="cat__t">${c.t}</span>
      <span class="cat__bar"><i style="--w:${(c.n / 48) * 100}%"></i></span>
    </button>`).join('');

  let stageReady = false;
  function drawBlueprint() {
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const p = reduced ? 1 : clamp((vh - r.top) / (vh * 0.8));
    const N = bps.length;
    bps.forEach((el, i) => {
      const local = clamp((p - (i / N) * 0.4) / 0.6);
      el.style.setProperty('--off', (1 - local).toFixed(4));
      el.style.setProperty('--op', local.toFixed(3));
    });
    if (!stageReady && p > 0.97) {
      stageReady = true;
      stage.classList.add('stage-ready');
      setTimeout(() => !activeKey && showCheck('engine'), 900);
    }
  }

  let activeKey = null;
  function showCheck(k) {
    const c = CHECKS.find(x => x.k === k);
    const hot = $(`.hot[data-k="${k}"]`, stage);
    if (!c || !hot) return;
    activeKey = k;
    $$('.hot', stage).forEach(h => h.classList.toggle('is-active', h === hot));
    $$('.cat', catsEl).forEach(h => h.classList.toggle('is-active', h.dataset.k === k));
    $('#tipN').textContent = c.n;
    $('#tipT').textContent = c.t;
    $('#tipD').textContent = c.d;
    const sw = stage.offsetWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
    const hx = hot.offsetLeft, hy = hot.offsetTop;
    let tx = hx + 26, ty = hy - th - 18;
    if (tx + tw > sw) tx = hx - tw - 26;
    tx = clamp(tx, 0, Math.max(0, sw - tw));
    if (ty < -40) ty = hy + 28;
    tip.style.setProperty('--tx', tx + 'px');
    tip.style.setProperty('--ty', ty + 'px');
    tip.classList.add('is-on');
  }
  $$('.hot', stage).forEach(h => {
    h.addEventListener('mouseenter', () => showCheck(h.dataset.k));
    h.addEventListener('click', () => showCheck(h.dataset.k));
    h.addEventListener('focus', () => showCheck(h.dataset.k));
  });
  $$('.cat', catsEl).forEach(c => {
    c.addEventListener('mouseenter', () => stageReady && showCheck(c.dataset.k));
    c.addEventListener('click', () => showCheck(c.dataset.k));
  });

  /* ---------- Valuation ---------- */
  const vBrand = $('#vBrand'), vYear = $('#vYear'), vKm = $('#vKm'), vCond = $('#vCond');
  const ticks = $('#ticks');
  const NS = 'http://www.w3.org/2000/svg';
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI - (i / 20) * Math.PI, major = i % 5 === 0;
    const r1 = 132, r2 = major ? 142 : 138;
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', 150 + r1 * Math.cos(a)); l.setAttribute('y1', 155 - r1 * Math.sin(a));
    l.setAttribute('x2', 150 + r2 * Math.cos(a)); l.setAttribute('y2', 155 - r2 * Math.sin(a));
    l.setAttribute('class', major ? 'tick tick--major' : 'tick');
    ticks.appendChild(l);
    if (major) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 150 + 100 * Math.cos(a)); t.setAttribute('y', 158 - 100 * Math.sin(a));
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'tick-label');
      t.textContent = i * 5;
      ticks.appendChild(t);
    }
  }

  const fillRange = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');

  // Generic number tween for any element
  const tweens = new WeakMap();
  function tweenText(el, to, fmt, dur = 900) {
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
    $('#gaugeFill').style.strokeDashoffset = 100 - pct * 100;
    $('#needle').style.transform = `rotate(${-90 + pct * 180}deg)`;
    fillRange(vYear); fillRange(vKm);
    tweenText($('#vLow'), round(v * 0.96), inrK);
    tweenText($('#vHigh'), round(v * 1.04), inrK);
  }
  [vBrand, vYear, vKm].forEach(el => el.addEventListener('input', valuate));
  $$('button', vCond).forEach(b => b.addEventListener('click', () => {
    $$('button', vCond).forEach(x => x.classList.toggle('is-active', x === b));
    moveInd(vCond, b);
    valuate();
  }));
  fillRange(vYear); fillRange(vKm);
  new IntersectionObserver((en, o) => {
    if (en[0].isIntersecting) { setTimeout(valuate, 250); o.disconnect(); }
  }, { threshold: 0.35 }).observe($('.value__card'));

  /* ---------- Sell form (3 steps) ---------- */
  const sf = $('#sellForm');
  const panels = $$('.sf__panel', sf);
  const stepTags = $$('.sf__steps > span[data-s]', sf);
  const sfNext = $('#sfNext'), sfBack = $('#sfBack'), sfErr = $('#sfErr');
  let step = 0;

  $('#fBrand').innerHTML += SELL_BRANDS.map(b => `<option>${b}</option>`).join('');
  const years = [];
  for (let y = 2025; y >= 2009; y--) years.push(`<option>${y}</option>`);
  years.push('<option>Before 2009</option>');
  $('#fMfg').innerHTML += years.join('');
  $('#fRegYear').innerHTML += years.join('');

  // Estimator → form hand-off
  $('#toSellForm').addEventListener('click', e => {
    e.preventDefault();
    const brand = vBrand.options[vBrand.selectedIndex].text;
    if ([...$('#fBrand').options].some(o => o.text === brand)) $('#fBrand').value = brand;
    $('#fMfg').value = vYear.value;
    goTo('#sell');
  });

  // Indian number formatting for expected price
  $('#fPrice').addEventListener('input', e => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
    e.target.value = digits ? (+digits).toLocaleString('en-IN') : '';
  });
  $$('input[inputmode="numeric"][maxlength="10"]').forEach(el =>
    el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, 10); }));
  const fSame = $('#fSame'), fMobile = $('#fMobile'), fWa = $('#fWa');
  const syncWa = () => { if (fSame.checked) { fWa.value = fMobile.value; fWa.closest('.in').classList.remove('is-invalid'); } fWa.readOnly = fSame.checked; };
  fSame.addEventListener('change', syncWa);
  fMobile.addEventListener('input', syncWa);

  // Validation shared by both forms
  const MOBILE = /^[6-9]\d{9}$/;
  function validate(scope, errEl) {
    let firstBad = null, msg = '';
    $$('.in', scope).forEach(wrap => {
      const ctrls = $$('input, select', wrap).filter(c => c.required);
      if (!ctrls.length) return;
      let ok = true;
      ctrls.forEach(c => {
        if (c.type === 'radio') { if (!$$(`input[name="${c.name}"]`, scope).some(r => r.checked)) ok = false; }
        else if (!c.value.trim()) ok = false;
        else if (c.pattern && !new RegExp(`^(?:${c.pattern})$`).test(c.value)) { ok = false; msg = msg || 'Enter a valid 10-digit mobile number.'; }
        else if (c.name === 'reg' && c.value.replace(/\s/g, '').length < 6) { ok = false; msg = msg || 'That registration number looks too short.'; }
      });
      wrap.classList.toggle('is-invalid', !ok);
      if (!ok && !firstBad) firstBad = wrap;
    });
    errEl.textContent = firstBad ? (msg || 'Please fill in the highlighted fields.') : '';
    if (firstBad) { const f = $('input, select', firstBad); f && f.focus({ preventScroll: true }); }
    return !firstBad;
  }
  // Clear invalid state as the user fixes things
  $$('form .in').forEach(w => ['input', 'change'].forEach(ev => w.addEventListener(ev, () => w.classList.remove('is-invalid'))));

  function goStep(n) {
    step = n;
    panels.forEach((p, i) => {
      p.classList.toggle('is-active', i === n);
      p.classList.toggle('is-left', i < n);
      p.toggleAttribute('inert', i !== n);
    });
    stepTags.forEach((t, i) => {
      t.classList.toggle('is-active', i === n);
      t.classList.toggle('is-done', i < n);
      t.querySelector('i').textContent = i < n ? '✓' : i + 1;
    });
    $('#sfBar').style.width = ((n + 1) / 3) * 100 + '%';
    sfBack.disabled = n === 0;
    sfNext.querySelector('span').textContent = n === 2 ? 'Submit details' : 'Continue';
    sfErr.textContent = '';
    const top = $('.sell__card').getBoundingClientRect().top;
    if (top < 0) $('.sell__card').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  goStep(0);
  sfBack.addEventListener('click', () => step > 0 && goStep(step - 1));
  sfNext.addEventListener('click', () => {
    if (!validate(panels[step], sfErr)) return;
    if (step < 2) return goStep(step + 1);
    submitSell();
  });
  sf.addEventListener('submit', e => { e.preventDefault(); sfNext.click(); });
  sf.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); sfNext.click(); }
  });

  function submitSell() {
    const data = Object.fromEntries(new FormData(sf));
    data.extra = new FormData(sf).getAll('extra').join(', ');
    // TODO: send `data` to your backend / CRM / email service here.
    console.info('Sell request', data);
    const ref = 'DV-' + String(Date.now()).slice(-6);
    $('#sfName').textContent = (data.name || 'there').split(' ')[0];
    $('#sfRef').textContent = ref;
    const text = `Hi Dharvika Motors, I'd like to sell my car (ref ${ref}).\n` +
      `${data.mfg} ${data.brand} ${data.model} ${data.variant}, ${data.fuel}, ${data.gear}\n` +
      `Reg: ${data.reg} (${data.state}, ${data.regYear}) · ${data.km} km · ${data.owner} owner\n` +
      `Expected: ₹${data.price}\nName: ${data.name}, ${data.city}`;
    let wa = $('#sfWa');
    if (!wa) {
      wa = document.createElement('a');
      wa.id = 'sfWa'; wa.className = 'btn btn--dark'; wa.target = '_blank'; wa.rel = 'noopener';
      wa.innerHTML = '<span>Also send on WhatsApp</span>';
      $('#sfAgain').before(wa, document.createElement('br'), document.createElement('br'));
    }
    wa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    sf.classList.add('is-done');
  }
  $('#sfAgain').addEventListener('click', () => {
    sf.reset(); syncWa();
    sf.classList.remove('is-done');
    goStep(0);
  });

  /* ---------- Finance: EMI calculator ---------- */
  const eP = $('#eP'), eD = $('#eD'), eR = $('#eR'), eT = $('#eT');
  function calcEmi() {
    const price = +eP.value, down = +eD.value / 100, rate = +eR.value, n = +$('.is-active', eT).dataset.v;
    const P = price * (1 - down), r = rate / 1200;
    const emi = r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n;
    const total = emi * n, interest = total - P;
    $('#ePOut').textContent = inr(price);
    $('#eDOut').textContent = `${eD.value}% · ${inr(price * down)}`;
    $('#eROut').textContent = `${rate}%`;
    [eP, eD, eR].forEach(fillRange);
    tweenText($('#eEmi'), emi, v => inr(Math.round(v / 10) * 10), 600);
    tweenText($('#eLoan'), P, inrK, 600);
    tweenText($('#eInt'), interest, inrK, 600);
    tweenText($('#eTot'), total, inrK, 600);
    $('#donutInt').style.strokeDashoffset = 100 - (total ? (interest / total) * 100 : 0);
  }
  [eP, eD, eR].forEach(el => el.addEventListener('input', calcEmi));
  $$('button', eT).forEach(b => b.addEventListener('click', () => {
    $$('button', eT).forEach(x => x.classList.toggle('is-active', x === b));
    moveInd(eT, b);
    calcEmi();
  }));
  [eP, eD, eR].forEach(fillRange);
  new IntersectionObserver((en, o) => {
    if (en[0].isIntersecting) { calcEmi(); o.disconnect(); }
  }, { threshold: 0.3 }).observe($('.emi'));
  $('#emiCta').addEventListener('click', e => {
    e.preventDefault();
    bookTestDrive(`Finance enquiry — car around ${inr(+eP.value)}`);
  });

  /* ---------- FAQ accordion ---------- */
  const accEase = 'cubic-bezier(.22, 1, .36, 1)';
  function accClose(d) {
    const body = $('.acc__body', d);
    if (reduced) { d.open = false; return; }
    const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: accEase });
    a.onfinish = () => { d.open = false; };
  }
  function accOpen(d) {
    d.open = true;
    const body = $('.acc__body', d);
    if (!reduced) body.animate([{ height: '0px', opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 460, easing: accEase });
  }
  $$('.acc__item').forEach(d => {
    $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      if (d.open) accClose(d);
      else { $$('.acc__item[open]').forEach(accClose); accOpen(d); }
    });
  });

  /* ---------- Test drive form ---------- */
  const td = $('#tdForm'), tdDate = $('#tdDate');
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  tdDate.min = today.toISOString().slice(0, 10);
  td.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(td, $('#tdErr'))) return;
    const data = Object.fromEntries(new FormData(td));
    // TODO: send `data` to your backend / CRM here.
    console.info('Test drive request', data);
    const when = new Date(data.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#tdMsg').textContent = `${data.slot} on ${when} · ${data.where}. We'll confirm on WhatsApp shortly.`;
    td.classList.add('is-done');
    setTimeout(() => { td.reset(); }, 400);
  });

  /* ---------- Stories carousel ---------- */
  const quotes = $$('.quote'), qBar = $('#qBar'), qIdx = $('#qIdx');
  let qi = 0, qT0 = performance.now(), qPaused = false, qElapsed = 0;
  const Q_DUR = 7000;
  function goQuote(n) {
    qi = (n + quotes.length) % quotes.length;
    quotes.forEach((q, i) => q.classList.toggle('is-active', i === qi));
    qIdx.textContent = String(qi + 1).padStart(2, '0');
    qT0 = performance.now(); qElapsed = 0;
  }
  $('#qNext').addEventListener('click', () => goQuote(qi + 1));
  $('#qPrev').addEventListener('click', () => goQuote(qi - 1));
  const storiesBody = $('.stories__body');
  storiesBody.addEventListener('mouseenter', () => { qPaused = true; qElapsed = performance.now() - qT0; });
  storiesBody.addEventListener('mouseleave', () => { qPaused = false; qT0 = performance.now() - qElapsed; });
  (function qLoop(now) {
    if (!qPaused) {
      const p = (now - qT0) / Q_DUR;
      qBar.style.transform = `scaleX(${clamp(p)})`;
      if (p >= 1) goQuote(qi + 1);
    }
    requestAnimationFrame(qLoop);
  })(performance.now());

  /* ---------- Newsletter ---------- */
  $('#news').addEventListener('submit', e => {
    e.preventDefault();
    $('#newsOk').classList.add('is-on');
    e.target.reset();
  });

  /* ---------- Marquee speed follows scroll ---------- */
  const marqueeAnim = !reduced && $('#marquee').getAnimations ? $('#marquee').getAnimations()[0] : null;
  let velocity = 0, dir = 1;

  /* ---------- Scroll loop ---------- */
  const heroSlides = $('#slides');
  const storyImg = $('.stories__media img'), showBg = $('#showBg');
  let ticking = false;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    const doc = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${doc > 0 ? y / doc : 0})`;

    nav.classList.toggle('is-scrolled', y > hero.offsetHeight - 70);
    if (!document.body.classList.contains('menu-open')) {
      nav.classList.toggle('is-hidden', y > lastY && y > 700);
    }
    const dy = y - lastY;
    if (dy !== 0) dir = dy > 0 ? 1 : -1;
    velocity = Math.min(Math.abs(dy), 80);
    lastY = y;

    if (!reduced) {
      if (y < hero.offsetHeight) heroSlides.style.transform = `translate3d(0, ${(y * 0.3).toFixed(1)}px, 0)`;
      const sr = storyImg.parentElement.getBoundingClientRect();
      if (sr.bottom > 0 && sr.top < vh) {
        const p = 1 - (sr.bottom) / (vh + sr.height);
        storyImg.style.transform = `translate3d(0, ${(-p * 13).toFixed(2)}%, 0)`;
      }
      const br = showBg.parentElement.getBoundingClientRect();
      if (br.bottom > 0 && br.top < vh) {
        const p = (vh - br.top) / (vh + br.height);
        showBg.style.transform = `translate3d(0, ${((p - 0.5) * 14).toFixed(2)}%, 0) scale(1.05)`;
      }
    }
    drawBlueprint();
    ticking = false;
  }
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (marqueeAnim) {
    let rate = 1;
    (function mLoop() {
      const target = dir * (1 + velocity / 12);
      rate += (target - rate) * 0.08;
      velocity *= 0.9;
      marqueeAnim.playbackRate = rate;
      requestAnimationFrame(mLoop);
    })();
  }

  addEventListener('resize', () => { if (activeKey && stageReady) showCheck(activeKey); });
})();
