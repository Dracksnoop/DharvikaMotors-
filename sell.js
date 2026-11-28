/* Dharvika Motors — Sell your car page */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA_NUMBER = '918821843333';
  const DRAFT_KEY = 'dm-sell-draft-v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    clear() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ } },
  };

  /* ---------- Data ---------- */
  const BRANDS = [
    ['Maruti Suzuki', 'MS', 800000], ['Hyundai', 'H', 1150000], ['Tata', 'T', 1050000], ['Mahindra', 'M', 1650000],
    ['Kia', 'K', 1350000], ['Toyota', 'TY', 2100000], ['Honda', 'HO', 1250000], ['MG', 'MG', 1500000],
    ['Renault', 'R', 650000], ['Skoda', 'S', 1550000], ['Volkswagen', 'VW', 1350000], ['Nissan', 'N', 750000],
  ];
  const MORE_BRANDS = [['Ford', 900000], ['Jeep', 2600000], ['Citroën', 1000000], ['BYD', 3000000], ['Isuzu', 2200000], ['Force Motors', 1500000],
    ['BMW', 6800000], ['Mercedes-Benz', 7200000], ['Audi', 6200000], ['Volvo', 6500000], ['Land Rover', 9000000], ['Jaguar', 7000000],
    ['Lexus', 9000000], ['Mini', 4500000], ['Porsche', 15000000], ['Other', 1000000]];
  const BASE = Object.fromEntries([...BRANDS.map(b => [b[0], b[2]]), ...MORE_BRANDS]);
  const MODELS = {
    'Maruti Suzuki': ['Swift', 'Baleno', 'Dzire', 'Brezza', 'Ertiga', 'WagonR', 'Alto K10', 'Celerio', 'Ciaz', 'XL6', 'Fronx', 'Grand Vitara', 'S-Presso', 'Ignis', 'Jimny'],
    Hyundai: ['Creta', 'Venue', 'i20', 'Grand i10 Nios', 'Verna', 'Aura', 'Exter', 'Alcazar', 'Tucson', 'Santro'],
    Tata: ['Nexon', 'Punch', 'Altroz', 'Tiago', 'Tigor', 'Harrier', 'Safari', 'Nexon EV', 'Curvv'],
    Mahindra: ['Thar', 'XUV700', 'Scorpio-N', 'Scorpio Classic', 'XUV300', 'XUV 3XO', 'Bolero', 'Bolero Neo', 'Marazzo'],
    Kia: ['Seltos', 'Sonet', 'Carens', 'Carnival'],
    Toyota: ['Innova Crysta', 'Fortuner', 'Glanza', 'Urban Cruiser Hyryder', 'Innova Hycross', 'Rumion', 'Camry'],
    Honda: ['City', 'Amaze', 'Elevate', 'WR-V', 'Jazz', 'Civic'],
    MG: ['Hector', 'Astor', 'ZS EV', 'Comet EV', 'Gloster'],
    Renault: ['Kwid', 'Kiger', 'Triber', 'Duster'],
    Skoda: ['Kushaq', 'Slavia', 'Octavia', 'Superb', 'Rapid'],
    Volkswagen: ['Taigun', 'Virtus', 'Polo', 'Vento'],
    Nissan: ['Magnite', 'Kicks'],
  };
  const PLATE_STATE = { MP: 'Madhya Pradesh (MP)', RJ: 'Rajasthan (RJ)', GJ: 'Gujarat (GJ)', MH: 'Maharashtra (MH)', CG: 'Chhattisgarh (CG)', DL: 'Delhi (DL)', UP: 'Uttar Pradesh (UP)' };
  const STEPS = 5;

  const form = $('#wz');
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const lakh = n => n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} Cr` : `₹${+(n / 1e5).toFixed(2)} L`;
  const val = name => { const el = form.elements[name]; if (!el) return ''; if (el instanceof RadioNodeList) return el.value; return el.value.trim(); };
  const checkedList = name => $$(`input[name="${name}"]:checked`, form).map(i => i.value);

  /* ---------- Nav + menu ---------- */
  const nav = $('#nav'), intro = $('#intro'), burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > intro.offsetHeight - 90);
    if (!document.body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 700);
    lastY = y;
    const r = $('#form').getBoundingClientRect();
    document.body.classList.toggle('in-form', r.top < innerHeight * .5 && r.bottom > innerHeight * .5);
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Reveal + split headings ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = t;
          w.append(wi); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal], [data-split], .journey').forEach(el => io.observe(el));

  /* ---------- Build options ---------- */
  const thisYear = 2026;
  ['#fMfg', '#fRegYear'].forEach(s => {
    const sel = $(s);
    for (let y = thisYear; y >= 2008; y--) sel.add(new Option(y, y));
    sel.add(new Option('Older than 2008', 'Older'));
  });
  $('#brandGrid').innerHTML = BRANDS.map(([b, m]) =>
    `<label class="brand-tile"><input type="radio" name="brand" value="${b}" /><span><b>${m}</b>${b}</span></label>`).join('');
  MORE_BRANDS.forEach(([b]) => $('#moreBrands').add(new Option(b, b)));

  /* ---------- Field behaviours ---------- */
  // number plate: uppercase, auto-space, auto state
  const fReg = $('#fReg');
  const fmtPlate = v => {
    const s = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const m = s.match(/^([A-Z]{0,2})(\d{0,2})([A-Z]{0,3})(\d{0,4})/);
    return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(' ') : s;
  };
  fReg.addEventListener('input', () => {
    fReg.value = fmtPlate(fReg.value);
    const code = fReg.value.slice(0, 2);
    const st = PLATE_STATE[code];
    if (st) { const r = $(`input[name="state"][value="${st}"]`); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
    else if (code.length === 2 && /^[A-Z]{2}$/.test(code)) { const r = $('input[name="state"][value="Other state"]'); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
  });

  // brand: tiles + "other brand" select are one choice
  const moreBrands = $('#moreBrands');
  const brandValue = () => val('brand') || moreBrands.value;
  moreBrands.addEventListener('change', () => {
    if (moreBrands.value) $$('input[name="brand"]', form).forEach(r => (r.checked = false));
    moreBrands.classList.toggle('is-set', !!moreBrands.value);
    updateModels(); refresh();
  });
  form.addEventListener('change', e => {
    if (e.target.name === 'brand') { moreBrands.value = ''; moreBrands.classList.remove('is-set'); updateModels(); }
  });
  function updateModels() {
    $('#modelList').innerHTML = (MODELS[brandValue()] || []).map(m => `<option value="${m}"></option>`).join('');
  }

  // price: Indian grouping
  const fPrice = $('#fPrice');
  const priceNum = () => +fPrice.value.replace(/\D/g, '') || 0;
  fPrice.addEventListener('input', () => {
    const n = priceNum();
    fPrice.value = n ? n.toLocaleString('en-IN') : '';
  });

  // mobile digits only
  ['#fMobile', '#fWa'].forEach(s => $(s).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); }));
  const sameWa = $('#fSameWa');
  sameWa.addEventListener('change', () => { $('#waField').hidden = sameWa.checked; });

  // warning note for high km / 3rd owner
  const updateWarn = () => { $('#warnNote').hidden = !$$('input[data-warn]:checked', form).length; };

  // photos (kept in the browser; shared via WhatsApp after submit)
  const photos = [];
  const fPhotos = $('#fPhotos'), drop = $('#drop');
  const renderThumbs = () => {
    $('#thumbs').innerHTML = photos.map((p, i) => `<div class="thumb-p"><img src="${p.url}" alt="Photo ${i + 1}" /><button type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`).join('');
  };
  const addFiles = files => {
    [...files].filter(f => f.type.startsWith('image/')).slice(0, 8 - photos.length).forEach(f => photos.push({ file: f, url: URL.createObjectURL(f) }));
    renderThumbs(); refresh();
  };
  fPhotos.addEventListener('change', () => { addFiles(fPhotos.files); fPhotos.value = ''; });
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, () => drop.classList.remove('is-over')));
  drop.addEventListener('drop', e => { e.preventDefault(); addFiles(e.dataTransfer.files); });
  $('#thumbs').addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const [p] = photos.splice(+b.dataset.rm, 1); URL.revokeObjectURL(p.url); renderThumbs();
  });

  /* ---------- Live ticket ---------- */
  const setT = (id, text, empty) => {
    const el = $(id); const t = text || empty;
    if (el.textContent !== t) {
      el.textContent = t; el.classList.toggle('is-empty', !text);
      if (text && !reduced) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    }
  };
  const estimate = () => {
    const b = brandValue(), yr = val('mfgYear'), kmEl = $('input[name="km"]:checked', form);
    if (!b || !yr || !kmEl) return null;
    const base = BASE[b] || 1000000;
    const age = Math.max(0, thisYear - (yr === 'Older' ? 2006 : +yr));
    const rate = base > 5e6 ? 0.875 : 0.93;
    let v = base * 0.92 * Math.pow(rate, age);
    v *= 1 - Math.min(+kmEl.dataset.mid / 200000, 1) * 0.28;
    const own = $('input[name="owner"]:checked', form); if (own) v *= +own.dataset.f;
    if (val('accident') === 'Major repair') v *= .88; else if (val('accident') === 'Minor dents / scratches') v *= .97;
    const r = n => Math.round(n / 5000) * 5000;
    return [r(v * .93), r(v * 1.05)];
  };
  const REQUIRED = ['reg', 'state', 'mfgYear', 'regYear', 'brand', 'model', 'variant', 'fuel', 'gear', 'km', 'owner', 'price', 'name', 'mobile', 'city', 'where'];
  function refresh() {
    const plate = val('reg');
    $('#tPlate').classList.toggle('is-set', !!plate);
    $('#tPlateTxt').textContent = plate || 'MP 09 •• ••••';
    $('#miniPlate').textContent = plate || 'MP 09 ••';
    const b = brandValue(), model = val('model');
    setT('#tBrand', b, 'Brand');
    setT('#tModel', model, 'Your model');
    setT('#tVariant', val('variant'), 'Variant');
    setT('#tYear', val('mfgYear'), '—');
    setT('#tKm', val('km').replace('Below ', '< ').replace('Above ', '> '), '—');
    setT('#tFuel', val('fuel'), '—');
    setT('#tGear', val('gear'), '—');
    setT('#tOwner', val('owner').replace(' owner', '').replace(' or above', '+'), '—');
    setT('#tState', (val('state').match(/\((\w+)\)/) || [, val('state') ? 'Other' : ''])[1], '—');
    const p = priceNum();
    setT('#tAsk', p ? lakh(p) : '', '—');
    const est = estimate();
    $('#tEst').hidden = !est;
    if (est) $('#tEstVal').textContent = `${lakh(est[0])} – ${lakh(est[1])}`;
    $('#priceHint').innerHTML = est ? `Cars like yours usually trade around <b>${lakh(est[0])} – ${lakh(est[1])}</b>. Your firm offer comes after inspection.` : 'Enter the amount you\'d be happy to accept.';
    $('#miniCar').textContent = [b, model].filter(Boolean).join(' ') || 'Your car';
    // completeness
    const filled = REQUIRED.filter(n => (n === 'brand' ? brandValue() : n === 'price' ? priceNum() : val(n))).length;
    const pct = Math.round(filled / REQUIRED.length * 100);
    $('#ringFg').style.strokeDashoffset = 100 - pct;
    $('#ringPct').textContent = pct + '%';
    $('#miniPct').textContent = pct + '%';
    updateWarn();
    saveDraft();
  }
  form.addEventListener('input', e => { clearInvalid(e.target); refresh(); });
  form.addEventListener('change', e => { clearInvalid(e.target); refresh(); });
  $('#mini').addEventListener('click', () => { const o = $('#ticket').classList.toggle('is-open'); $('#mini').setAttribute('aria-expanded', o); });
  

  /* ---------- Validation ---------- */
  const err = $('#wzErr');
  function clearInvalid(el) { const w = el.closest('.in, .consent'); if (w) w.classList.remove('is-invalid'); err.textContent = ''; }
  const RULES = {
    reg: v => /^[A-Z]{2} ?\d{1,2} ?[A-Z]{0,3} ?\d{1,4}$/.test(v) || 'Enter a valid registration number, like MP 09 AB 1234.',
    mobile: v => /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit mobile number.',
    whatsapp: v => /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit WhatsApp number.',
    price: () => priceNum() >= 50000 || 'Enter your expected price (at least ₹50,000).',
    name: v => v.length >= 2 || 'Tell us your name.',
  };
  function validate(step) {
    const scope = $(`.wz__step[data-step="${step}"]`);
    let first = null, msg = '';
    $$('[data-req]', scope).forEach(w => {
      if (w.hidden) return;
      let ok = true, m = 'Please fill in the highlighted fields.';
      const group = w.dataset.group;
      if (group === 'consent') ok = $('#fConsent').checked, m = 'Please tick the consent box to continue.';
      else if (group === 'brand') ok = !!brandValue();
      else if (group) ok = !!$(`input[name="${group}"]:checked`, form);
      else {
        const f = $('input, select', w); const v = f.value.trim();
        ok = !!v;
        if (ok && RULES[f.name]) { const r = RULES[f.name](v); if (r !== true) { ok = false; m = r; } }
      }
      w.classList.toggle('is-invalid', !ok);
      if (!ok && !first) { first = w; msg = m; }
    });
    if (first) {
      err.textContent = msg;
      const r = first.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 80) first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      const f = $('input:not([type=radio]):not([type=checkbox]), select', first); if (f) f.focus({ preventScroll: true });
    }
    return !first;
  }

  /* ---------- Steps ---------- */
  let step = 1;
  const stepEls = $$('.wz__step'), stops = $$('.road__stops li');
  stepEls.forEach(s => [...s.children].forEach((c, i) => c.style.setProperty('--k', i)));
  function paintRoad() {
    const pct = (step - 1) / (STEPS - 1);
    $('#roadFill').style.transform = `scaleX(${pct})`;
    const car = $('#roadCar');
    car.style.left = `calc(10px + (100% - 20px) * ${pct})`;
    if (!reduced) { car.classList.remove('is-driving'); void car.offsetWidth; car.classList.add('is-driving'); }
    stops.forEach((li, i) => { li.classList.toggle('is-active', i + 1 === step); li.classList.toggle('is-done', i + 1 < step); });
    $('#wzCount').textContent = `Step ${step} of ${STEPS}`;
    $('#wzName').textContent = stepEls[step - 1].dataset.name;
    $('#wzBack').disabled = step === 1;
    const last = step === STEPS;
    $('#wzNextLbl').textContent = last ? 'Get my offer' : 'Continue';
    $('#wzNext').classList.toggle('btn--submit', last);
  }
  function goStep(n, { scroll = true } = {}) {
    if (n === step || n < 1 || n > STEPS) return;
    const dir = n > step ? 1 : -1;
    const from = stepEls[step - 1], to = stepEls[n - 1];
    from.classList.remove('is-current', 'enter-r', 'enter-l');
    if (!reduced) { from.classList.add(dir > 0 ? 'leave-l' : 'leave-r'); setTimeout(() => from.classList.remove('leave-l', 'leave-r'), 420); }
    to.classList.remove('leave-l', 'leave-r');
    to.classList.add('is-current', dir > 0 ? 'enter-r' : 'enter-l');
    step = n;
    if (step === STEPS) renderReview();
    paintRoad(); err.textContent = ''; saveDraft();
    if (scroll) {
      const top = $('#road').getBoundingClientRect().top + scrollY - 90;
      if (Math.abs(scrollY - top) > 120) scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  $('#wzBack').addEventListener('click', () => goStep(step - 1));
  stops.forEach((li, i) => li.addEventListener('click', () => { if (i + 1 < step) goStep(i + 1); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(step)) return;
    if (step < STEPS) goStep(step + 1); else submit();
  });

  /* ---------- Review ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function renderReview() {
    const card = (title, go, rows) => `<div class="rv"><div class="rv__h"><span class="mono">${title}</span><button type="button" data-edit="${go}">Edit</button></div><dl>${rows.filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`;
    $('#review').innerHTML = [
      card('Registration', 1, [['Number', val('reg')], ['State', val('state')], ['Manufactured', val('mfgYear')], ['Registered', val('regYear')]]),
      card('Your car', 2, [['Brand', brandValue()], ['Model', val('model')], ['Variant', val('variant')], ['Fuel', val('fuel')], ['Transmission', val('gear')]]),
      card('Condition', 3, [['Driven', val('km') + ' km'], ['Ownership', val('owner')], ['Accidents', val('accident')], ['Extras', checkedList('extras').join(', ')], ['Photos', photos.length ? `${photos.length} added` : '']]),
      card('Price & contact', 4, [['Expected price', priceNum() ? inr(priceNum()) : ''], ['Name', val('name')], ['Mobile', '+91 ' + val('mobile')], ['WhatsApp', sameWa.checked ? 'Same as mobile' : '+91 ' + val('whatsapp')], ['City', val('city')], ['Inspection', val('where')], ['Call time', val('slot')]]),
    ].join('');
  }
  $('#review').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) goStep(+b.dataset.edit); });

  /* ---------- Submit ---------- */
  function collect() {
    return {
      reg: val('reg'), state: val('state'), mfgYear: val('mfgYear'), regYear: val('regYear'),
      brand: brandValue(), model: val('model'), variant: val('variant'), fuel: val('fuel'), transmission: val('gear'),
      km: val('km'), owner: val('owner'), accident: val('accident'), extras: checkedList('extras'), photos: photos.length,
      expectedPrice: priceNum(), name: val('name'), mobile: val('mobile'), whatsapp: sameWa.checked ? val('mobile') : val('whatsapp'),
      city: val('city'), inspection: val('where'), callTime: val('slot'),
    };
  }
  function submit() {
    const btn = $('#wzNext');
    btn.classList.add('is-loading'); btn.disabled = true;
    const data = collect();
    const ref = 'DM-' + Date.now().toString(36).slice(-5).toUpperCase();
    // TODO: send `data` to the CRM / email endpoint once one exists. For now the lead goes out via WhatsApp below.
    console.info('Sell request', ref, data);
    setTimeout(() => {
      btn.classList.remove('is-loading'); btn.disabled = false;
      const msg = [
        `Hi Dharvika Motors, I'd like to sell my car. (Ref ${ref})`,
        `${data.mfgYear} ${data.brand} ${data.model} ${data.variant}`,
        `Reg: ${data.reg} (${data.state}), registered ${data.regYear}`,
        `${data.fuel} · ${data.transmission} · ${data.km} km · ${data.owner}`,
        data.accident ? `Accident history: ${data.accident}` : '',
        data.extras.length ? `Extras: ${data.extras.join(', ')}` : '',
        `Expected price: ${inr(data.expectedPrice)}`,
        `Inspection: ${data.inspection}${data.callTime ? ' · Call: ' + data.callTime : ''}`,
        `${data.name}, ${data.city} · +91 ${data.mobile}`,
      ].filter(Boolean).join('\n');
      $('#doneRef').textContent = ref;
      $('#doneName').textContent = data.name.split(' ')[0];
      $('#doneMobile').textContent = '+91 ' + data.mobile.replace(/(\d{5})(\d{5})/, '$1 $2');
      $('#doneWhere').textContent = data.inspection.startsWith('Showroom') ? 'our Telephone Square showroom' : 'your home or office';
      $('#doneWa').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
      const files = photos.map(p => p.file);
      const canShare = files.length && navigator.canShare && navigator.canShare({ files });
      $('#donePhotos').hidden = !canShare;
      form.hidden = true; $('#road').hidden = true; $('.wz__count').hidden = true;
      $('#done').hidden = false;
      $('#ticket').classList.add('is-done');
      store.clear();
      const top = $('#form').getBoundingClientRect().top + scrollY - 40;
      scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }, reduced ? 0 : 900);
  }
  $('#donePhotos').addEventListener('click', async () => {
    try { await navigator.share({ files: photos.map(p => p.file), title: 'My car photos', text: `Photos for request ${$('#doneRef').textContent}` }); } catch (e) { /* user cancelled */ }
  });
  $('#doneAgain').addEventListener('click', () => { store.clear(); location.hash = 'form'; location.reload(); });

  /* ---------- Draft save / restore ---------- */
  let restoring = false;
  function saveDraft() {
    if (restoring || !$('#done').hidden) return;
    const d = { step, fields: {} };
    $$('input, select', form).forEach(el => {
      if (!el.name || el.type === 'file') return;
      if (el.type === 'radio') { if (el.checked) d.fields[el.name] = el.value; }
      else if (el.type === 'checkbox') { (d.fields[el.name] = d.fields[el.name] || []); if (el.checked) d.fields[el.name].push(el.value); }
      else d.fields[el.name] = el.value;
    });
    d.more = moreBrands.value; d.sameWa = sameWa.checked;
    store.set(d);
  }
  function restore() {
    const d = store.get();
    if (!d || !d.fields || !Object.values(d.fields).some(v => (Array.isArray(v) ? v.length : v))) return false;
    restoring = true;
    Object.entries(d.fields).forEach(([name, v]) => {
      $$(`[name="${name}"]`, form).forEach(el => {
        if (el.type === 'radio') el.checked = el.value === v;
        else if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
        else el.value = v;
      });
    });
    if (d.more) { moreBrands.value = d.more; moreBrands.classList.add('is-set'); }
    sameWa.checked = d.sameWa !== false; $('#waField').hidden = sameWa.checked;
    updateModels();
    restoring = false;
    const target = Math.min(Math.max(1, d.step || 1), STEPS);
    if (target > 1) goStep(target, { scroll: false });
    return true;
  }
  function toast(html, action, onAction) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${html}</span>${action ? `<button type="button">${action}</button>` : ''}`;
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('is-on'));
    if (action) t.querySelector('button').addEventListener('click', () => { onAction(); t.classList.remove('is-on'); });
    setTimeout(() => { t.classList.remove('is-on'); setTimeout(() => t.remove(), 700); }, 6000);
  }

  paintRoad();
  if (restore()) toast('We kept the details you entered last time.', 'Start over', () => { store.clear(); location.reload(); });
  refresh(); onScroll();
})();
