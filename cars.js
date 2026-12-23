/* Dharvika Motors — Buy a car (listing) */
(() => {
  const { $, $$, esc, card, reduced, openModal, onWish, closeSearch } = window.SHOP;
  const { CARS, lakh, mileageUnit, img, wish, ownerLabel, parseQuery } = window.DM;
  const P_MIN = 200000, P_MAX = 4000000, Y_MIN = 2017, KM_MAX = 70000, PAGE = 12;

  const state = { q: '', body: new Set(), premium: false, brand: new Set(), fuel: new Set(), gear: new Set(), owner: new Set(), seats: new Set(), min: P_MIN, max: P_MAX, year: Y_MIN, km: KM_MAX, sort: 'rec', saved: false };
  let shown = PAGE, view = 'grid';
  const cmp = new Set();

  const FACETS = {
    brand: { label: v => v, get: c => c.brand },
    body: { label: v => v, get: c => c.body, order: ['Hatchback', 'Sedan', 'SUV', 'MUV'] },
    fuel: { label: v => v, get: c => c.fuel, order: ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'] },
    gear: { label: v => v, get: c => c.gear, order: ['Manual', 'Automatic'] },
    owner: { label: v => ownerLabel(+v), get: c => String(c.owner) },
    seats: { label: v => v + ' seats', get: c => String(c.seats) },
  };

  /* ---------- URL in/out ---------- */
  const params = new URLSearchParams(location.search);
  const list = k => (params.get(k) || '').split(',').map(s => s.trim()).filter(Boolean);
  const norm = (k, v) => { const all = [...new Set(CARS.map(FACETS[k].get))]; return all.find(a => a.toLowerCase() === v.toLowerCase()); };
  Object.keys(FACETS).forEach(k => list(k).forEach(v => { const n = norm(k, v); if (n) state[k].add(n); }));
  if (list('body').some(v => v.toLowerCase() === 'premium')) state.premium = true;
  if (params.get('q')) state.q = params.get('q');
  if (params.get('min')) state.min = Math.max(P_MIN, +params.get('min') || P_MIN);
  if (params.get('max')) state.max = Math.min(P_MAX, +params.get('max') || P_MAX);
  if (params.get('year')) state.year = +params.get('year') || Y_MIN;
  if (params.get('km')) state.km = +params.get('km') || KM_MAX;
  if (params.get('sort')) state.sort = params.get('sort');
  if (params.get('saved')) state.saved = true;
  const budgetMap = { u4: [0, 400000], '4-6': [400000, 600000], '6-8': [600000, 800000], '8-12': [800000, 1200000], '12-20': [1200000, 2000000], '20+': [2000000, P_MAX] };
  if (budgetMap[params.get('budget')]) [state.min, state.max] = budgetMap[params.get('budget')].map((v, i) => i ? v : Math.max(P_MIN, v));

  const writeURL = () => {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    Object.keys(FACETS).forEach(k => { if (state[k].size) p.set(k, [...state[k]].join(',')); });
    if (state.premium) p.set('body', [...state.body, 'premium'].join(','));
    if (state.min > P_MIN) p.set('min', state.min);
    if (state.max < P_MAX) p.set('max', state.max);
    if (state.year > Y_MIN) p.set('year', state.year);
    if (state.km < KM_MAX) p.set('km', state.km);
    if (state.sort !== 'rec') p.set('sort', state.sort);
    if (state.saved) p.set('saved', 1);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  /* ---------- Matching ---------- */
  const words = s => s.toLowerCase().split(/\s+/).filter(Boolean);
  let pq = { q: null };
  const parsed = () => (pq.q === state.q ? pq : (pq = { q: state.q, ...parseQuery(state.q) }));
  function match(c, skip) {
    if (state.q) {
      const { text, min, max } = parsed();
      if (c.price < min || c.price > max) return false;
      if (text) {
        const hay = `${c.brand} ${c.model} ${c.variant} ${c.fuel} ${c.gear} ${c.body} ${c.color} ${c.year} ${c.seats} seater ${ownerLabel(c.owner)}`.toLowerCase(), tight = hay.replace(/\s+/g, '');
        if (!words(text).every(w => hay.includes(w) || tight.includes(w)) && !tight.includes(text.replace(/\s+/g, ''))) return false;
      }
    }
    for (const k of Object.keys(FACETS)) if (k !== skip && state[k].size && !state[k].has(FACETS[k].get(c))) return false;
    if (state.premium && !c.premium) return false;
    if (c.price < (state.min <= P_MIN ? 0 : state.min)) return false;
    if (state.max < P_MAX && c.price > state.max) return false;
    if (state.year > Y_MIN && c.year < state.year) return false;
    if (state.km < KM_MAX && c.km > state.km) return false;
    if (state.saved && !wish.has(c.id)) return false;
    return true;
  }
  const SORTS = {
    rec: (a, b) => a.listed - b.listed,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'year-desc': (a, b) => b.year - a.year || a.km - b.km,
    'km-asc': (a, b) => a.km - b.km,
  };

  /* ---------- Build facet checkboxes ---------- */
  $$('.fcheck').forEach(box => {
    const k = box.dataset.key, f = FACETS[k];
    let vals = [...new Set(CARS.map(f.get))];
    vals.sort(f.order ? (a, b) => f.order.indexOf(a) - f.order.indexOf(b) : (a, b) => CARS.filter(c => f.get(c) === b).length - CARS.filter(c => f.get(c) === a).length || a.localeCompare(b));
    box.innerHTML = vals.map(v => `<label data-v="${esc(v)}"><input type="checkbox" value="${esc(v)}" /><span>${esc(f.label(v))}</span><small></small></label>`).join('');
    box.addEventListener('change', e => { const v = e.target.value; e.target.checked ? state[k].add(v) : state[k].delete(v); if (k === 'body') state.premium = false; update(); });
  });

  /* ---------- Controls ---------- */
  const pMin = $('#pMin'), pMax = $('#pMax'), yearMin = $('#yearMin'), kmMax = $('#kmMax'), q = $('#hq'), sortSel = $('#sort');
  const fmtL = v => `₹${+(v / 1e5).toFixed(v % 1e5 ? 2 : 0)} L`;
  const paintDual = () => {
    const a = (+pMin.value - P_MIN) / (P_MAX - P_MIN) * 100, b = (+pMax.value - P_MIN) / (P_MAX - P_MIN) * 100;
    $('#dualFill').style.left = a + '%'; $('#dualFill').style.width = (b - a) + '%';
    $('#pMinOut').textContent = +pMin.value <= P_MIN ? 'Any' : fmtL(+pMin.value);
    $('#pMaxOut').textContent = +pMax.value >= P_MAX ? '₹40 L +' : fmtL(+pMax.value);
  };
  const onDual = e => {
    let a = +pMin.value, b = +pMax.value;
    if (a > b - 100000) { if (e.target === pMin) a = b - 100000; else b = a + 100000; pMin.value = a; pMax.value = b; }
    state.min = a; state.max = b; paintDual(); update();
  };
  pMin.addEventListener('input', onDual); pMax.addEventListener('input', onDual);
  $$('#quickBudget button').forEach(b => b.addEventListener('click', () => {
    const on = b.classList.contains('is-on');
    state.min = on ? P_MIN : Math.max(P_MIN, +b.dataset.min); state.max = on ? P_MAX : +b.dataset.max;
    update();
  }));
  const fillRange = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
  yearMin.addEventListener('input', () => { state.year = +yearMin.value; update(); });
  kmMax.addEventListener('input', () => { state.km = +kmMax.value; update(); });
  let qTimer;
  q.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = q.value.trim(); update(); }, 160); });
  // On this page the header search filters live instead of navigating
  const hs = $('#hsearch'); hs.dataset.live = '1';
  hs.addEventListener('submit', e => { e.preventDefault(); clearTimeout(qTimer); state.q = q.value.trim(); closeSearch(); update(); scrollTo({ top: $('.results').getBoundingClientRect().top + scrollY - 140, behavior: reduced ? 'auto' : 'smooth' }); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; update(); });
  $$('#catsRow button').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.body;
    state.body.clear(); state.premium = false;
    if (v === 'Premium') state.premium = true; else if (v) state.body.add(v);
    update();
  }));
  $$('.view button').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view; $$('.view button').forEach(x => x.classList.toggle('is-on', x === b));
    $('#grid').classList.toggle('is-list', view === 'list');
  }));
  $('#savedToggle').addEventListener('click', () => { state.saved = !state.saved; update(); });
  const clearAll = () => {
    Object.keys(FACETS).forEach(k => state[k].clear());
    Object.assign(state, { q: '', premium: false, min: P_MIN, max: P_MAX, year: Y_MIN, km: KM_MAX, saved: false });
    q.value = ''; update();
  };
  $('#clearAll').addEventListener('click', clearAll);
  $('#emptyClear').addEventListener('click', clearAll);
  $('#loadMore').addEventListener('click', () => { shown += PAGE; render(false); });

  /* ---------- Drawer (mobile) ---------- */
  const fp = $('#fp'), scrim = $('#fpScrim');
  const openFp = o => { fp.classList.toggle('is-open', o); scrim.classList.toggle('is-on', o); document.body.style.overflow = o ? 'hidden' : ''; };
  $('#openFilters').addEventListener('click', () => openFp(true));
  [$('#fpClose'), scrim, $('#fpApply')].forEach(el => el.addEventListener('click', () => { openFp(false); if (el.id === 'fpApply') scrollTo({ top: $('.results').getBoundingClientRect().top + scrollY - 70, behavior: reduced ? 'auto' : 'smooth' }); }));

  /* ---------- Chips ---------- */
  const x = '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5 5 15"/></svg>';
  function chips() {
    const out = [];
    if (state.q) out.push([`“${state.q}”`, () => { state.q = ''; q.value = ''; }]);
    if (state.premium) out.push(['Premium', () => (state.premium = false)]);
    Object.keys(FACETS).forEach(k => state[k].forEach(v => out.push([FACETS[k].label(v), () => state[k].delete(v)])));
    if (state.min > P_MIN || state.max < P_MAX) out.push([`${state.min > P_MIN ? fmtL(state.min) : 'Up'} – ${state.max < P_MAX ? fmtL(state.max) : '₹40 L +'}`.replace('Up –', 'Up to'), () => { state.min = P_MIN; state.max = P_MAX; }]);
    if (state.year > Y_MIN) out.push([`${state.year} or newer`, () => (state.year = Y_MIN)]);
    if (state.km < KM_MAX) out.push([`Under ${state.km.toLocaleString('en-IN')} km`, () => (state.km = KM_MAX)]);
    if (state.saved) out.push(['Saved cars', () => (state.saved = false)]);
    const bar = $('#chipsbar');
    bar.innerHTML = out.map((c, i) => `<button type="button" class="fchip" data-i="${i}">${esc(c[0])}${x}</button>`).join('') + (out.length > 1 ? '<button type="button" class="fchip fchip--clear" data-all>Clear all</button>' : '');
    bar.onclick = e => { const b = e.target.closest('.fchip'); if (!b) return; if (b.hasAttribute('data-all')) return clearAll(); out[+b.dataset.i][1](); update(); };
    return out.length;
  }

  /* ---------- Render ---------- */
  let results = [];
  function update() { shown = PAGE; syncControls(); render(true); writeURL(); }
  function syncControls() {
    pMin.value = state.min; pMax.value = state.max; paintDual();
    yearMin.value = state.year; fillRange(yearMin); $('#yearOut').textContent = state.year > Y_MIN ? `${state.year} or newer` : 'Any year';
    kmMax.value = state.km; fillRange(kmMax); $('#kmOut').textContent = state.km < KM_MAX ? `${state.km.toLocaleString('en-IN')} km` : 'Any';
    sortSel.value = state.sort;
    $$('#quickBudget button').forEach(b => b.classList.toggle('is-on', Math.max(P_MIN, +b.dataset.min) === state.min && +b.dataset.max === state.max));
    const onlyBody = state.body.size === 1 ? [...state.body][0] : null;
    $$('#catsRow button').forEach(b => b.classList.toggle('is-on', state.premium ? b.dataset.body === 'Premium' : (b.dataset.body === '' ? !state.body.size : b.dataset.body === onlyBody)));
    // facet checkboxes + live counts
    $$('.fcheck').forEach(box => {
      const k = box.dataset.key;
      $$('label', box).forEach(l => {
        const v = l.dataset.v, n = CARS.filter(c => match(c, k) && FACETS[k].get(c) === v).length;
        l.querySelector('input').checked = state[k].has(v);
        l.querySelector('small').textContent = n;
        l.classList.toggle('is-zero', !n && !state[k].has(v));
      });
    });
    $('#savedToggle').setAttribute('aria-pressed', state.saved);
    $('#savedCount').textContent = wish.all().filter(id => CARS.some(c => c.id === id)).length;
  }
  function render(reset) {
    results = CARS.filter(c => match(c)).sort(SORTS[state.sort] || SORTS.rec);
    const n = results.length;
    $('#count').textContent = n; $('#countLbl').textContent = n === 1 ? 'car' : 'cars';
    $('#fpCount').textContent = n;
    const grid = $('#grid'), from = reset ? 0 : grid.children.length;
    const slice = results.slice(from, shown);
    const html = slice.map((c, i) => card(c, i, { compare: true, cmpOn: cmp.has(c.id) })).join('');
    if (reset) grid.innerHTML = html; else grid.insertAdjacentHTML('beforeend', html);
    $('#empty').hidden = n > 0;
    $('#loadMore').hidden = shown >= n;
    $('#loadMore span').textContent = `Show ${Math.min(PAGE, n - shown)} more`;
    const active = chips();
    const badge = $('#filterBadge'); badge.hidden = !active; badge.textContent = active;
    $('#clearAll').disabled = !active;
  }
  onWish(() => { syncControls(); if (state.saved) render(true); });

  /* ---------- Compare ---------- */
  const tray = $('#tray');
  $('#grid').addEventListener('change', e => {
    const i = e.target.closest('[data-cmp]'); if (!i) return;
    const id = i.dataset.cmp;
    if (i.checked) { if (cmp.size >= 3) { i.checked = false; flashTray(); return; } cmp.add(id); } else cmp.delete(id);
    paintTray();
  });
  function flashTray() { if (reduced) return; tray.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 350 }); }
  function paintTray() {
    const cars = [...cmp].map(id => CARS.find(c => c.id === id));
    const slots = cars.map(c => `<div class="tray__slot"><img src="${img(c.id)}" alt="" /><span>${esc(c.model)}</span><button type="button" data-rm="${c.id}" aria-label="Remove ${esc(c.name)}">×</button></div>`);
    while (slots.length < 3) slots.push(`<div class="tray__slot tray__slot--empty">${slots.length < 2 ? 'Add a car' : 'Add one more'}</div>`);
    $('#traySlots').innerHTML = slots.join('');
    tray.classList.toggle('is-on', cmp.size > 0);
    document.body.classList.toggle('has-tray', cmp.size > 0);
    $('#trayGo').disabled = cmp.size < 2;
    $('#trayGo span').textContent = cmp.size < 2 ? 'Pick 2 to compare' : `Compare ${cmp.size}`;
    $$('[data-cmp]').forEach(x => (x.checked = cmp.has(x.dataset.cmp)));
  }
  $('#traySlots').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { cmp.delete(b.dataset.rm); paintTray(); } });
  $('#trayClear').addEventListener('click', () => { cmp.clear(); paintTray(); });
  $('#trayGo').addEventListener('click', () => {
    const cars = [...cmp].map(id => CARS.find(c => c.id === id));
    const best = (key, dir) => { const vals = cars.map(c => c[key]); const b = dir > 0 ? Math.max(...vals) : Math.min(...vals); return c => (c[key] === b && cars.length > 1 ? ' class="is-best"' : ''); };
    const rows = [
      ['Price', c => lakh(c.price), best('price', -1)], ['Model year', c => c.year, best('year', 1)], ['Kilometres', c => c.km.toLocaleString('en-IN') + ' km', best('km', -1)],
      ['Fuel', c => c.fuel], ['Transmission', c => c.gear], ['Owners', c => ownerLabel(c.owner)], ['Body type', c => c.body], ['Seats', c => c.seats],
      ['Engine', c => c.engine + ' cc'], ['Power', c => c.power + ' bhp', best('power', 1)], ['Mileage', c => `${c.mileage} ${mileageUnit(c)}`, best('mileage', 1)], ['Insurance', c => c.insurance],
      ['Top features', c => c.features.slice(-3).join(', ')],
    ];
    $('#cmpBody').innerHTML = `<table><thead><tr><th></th>${cars.map(c => `<td><img src="${img(c.id)}" alt="" /><b>${esc(c.name)}</b><span>${esc(c.variant)} · ${c.year}</span><a class="btn btn--dark btn--sm" href="car.php?id=${encodeURIComponent(c.id)}"><span>View car</span></a></td>`).join('')}</tr></thead><tbody>${rows.map(([k, f, hl]) => `<tr><th>${k}</th>${cars.map(c => `<td${hl ? hl(c) : ''}>${esc(f(c))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    openModal($('#cmp'));
  });

  /* ---------- Go ---------- */
  q.value = state.q;
  $('#headCount').textContent = CARS.length;
  syncControls(); render(true); paintTray();
})();
