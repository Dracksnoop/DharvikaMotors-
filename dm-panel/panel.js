/* Dharvika Motors — listings panel */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSRF = $('meta[name="csrf"]').content;
  const lakh = p => (p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Crore` : `₹${+(p / 1e5).toFixed(2)} Lakh`);
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const digits = v => String(v ?? '').replace(/[^\d]/g, '');
  const ownerLabel = n => ['', '1st owner', '2nd owner', '3rd owner'][n] || `${n}th owner`;
  const pic = p => (p ? '../' + p : '../assets/placeholder-car.svg');
  const YEAR = new Date().getFullYear();

  const BRANDS = {
    'Maruti Suzuki': ['Alto K10', 'Alto 800', 'S-Presso', 'Wagon R', 'Celerio', 'Swift', 'Dzire', 'Baleno', 'Ignis', 'Ertiga', 'XL6', 'Brezza', 'Fronx', 'Grand Vitara', 'Ciaz', 'Eeco'],
    Hyundai: ['Santro', 'Grand i10', 'Grand i10 Nios', 'i20', 'Aura', 'Xcent', 'Venue', 'Creta', 'Verna', 'Alcazar', 'Exter'],
    Tata: ['Tiago', 'Tigor', 'Altroz', 'Punch', 'Nexon', 'Harrier', 'Safari'],
    Mahindra: ['KUV100', 'XUV300', 'XUV 3XO', 'Bolero', 'Bolero Neo', 'Scorpio', 'Scorpio-N', 'Thar', 'Thar ROXX', 'XUV500', 'XUV700', 'Marazzo'],
    Kia: ['Sonet', 'Seltos', 'Carens'],
    Honda: ['Brio', 'Jazz', 'Amaze', 'WR-V', 'City', 'Elevate'],
    Toyota: ['Glanza', 'Urban Cruiser Hyryder', 'Etios', 'Innova', 'Innova Crysta', 'Innova Hycross', 'Fortuner'],
    Renault: ['Kwid', 'Triber', 'Kiger', 'Duster'],
    Nissan: ['Magnite', 'Kicks', 'Micra'],
    Skoda: ['Rapid', 'Kushaq', 'Slavia'],
    Volkswagen: ['Polo', 'Vento', 'Taigun', 'Virtus'],
    MG: ['Hector', 'Astor', 'ZS EV', 'Comet EV'],
    Ford: ['Figo', 'Aspire', 'EcoSport', 'Endeavour'],
  };
  const FEATURES = [
    'Power steering', 'Power windows', 'Central locking', 'ABS with EBD', 'Dual airbags', '6 airbags',
    'Touchscreen infotainment', 'Android Auto & Apple CarPlay', 'Rear parking sensors', 'Reverse camera', 'Steering-mounted controls',
    'Alloy wheels', 'Automatic climate control', 'Push-button start', 'Cruise control', 'LED headlamps',
    'Electric sunroof', 'Connected car tech', 'Wireless charger', 'Ventilated front seats', 'Factory-fitted CNG kit', 'Rear AC vents',
  ];
  const TAGS = ['', 'New arrival', 'Price drop', 'Low km', 'Rare find', 'Premium'];

  let cars = [];
  let tab = 'live';

  /* ---------- Talking to the server ---------- */
  async function api(a, body, { form } = {}) {
    let res;
    try {
      res = await fetch(`api.php?a=${a}`, {
        method: body || form ? 'POST' : 'GET',
        headers: { 'X-CSRF': CSRF, ...(form ? {} : body ? { 'Content-Type': 'application/json' } : {}) },
        body: form || (body ? JSON.stringify(body) : undefined),
        credentials: 'same-origin',
      });
    } catch (e) { throw Object.assign(new Error('No internet connection. Please check and try again.'), {}); }
    const j = await res.json().catch(() => ({ ok: false, error: 'The server sent an unexpected reply.' }));
    if (res.status === 401 || j.login) { location.reload(); throw new Error('Please sign in again.'); }
    if (!res.ok || !j.ok) throw Object.assign(new Error(j.error || 'Something went wrong.'), { fields: j.fields });
    return j;
  }
  function toast(msg, err = false) {
    const t = $('#toast');
    t.textContent = msg; t.classList.toggle('is-err', err); t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), err ? 6000 : 3200);
  }
  const busy = (b, on) => { if (b) { b.classList.toggle('is-busy', on); b.disabled = on; } };

  /* ---------- Tabs ---------- */
  function go(t) {
    tab = t;
    $$('.top__tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
    $$('[data-panel]').forEach(p => (p.hidden = p.dataset.panel !== t));
    if (t === 'leads') loadLeads();
    scrollTo(0, 0);
  }
  $$('.top__tabs [data-tab]').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

  /* ---------- Lists ---------- */
  const title = c => `${c.year || ''} ${c.brand || ''} ${c.model || ''}`.trim();
  function row(c, list) {
    const live = c.status === 'live' || !c.status;
    const n = (c.photos || []).length;
    const status = live ? '<span class="pill pill--live">On website</span>' : c.status === 'sold' ? '<span class="pill pill--sold">Sold</span>' : '<span class="pill pill--hidden">Hidden</span>';
    const idx = list.indexOf(c);
    return `<article class="row" data-id="${esc(c.id)}">
      <div class="row__img"><img src="${esc(pic((c.photos || [])[0]))}" alt="" loading="lazy" />${n > 1 ? `<i>${n} photos</i>` : ''}</div>
      <div class="row__t">
        <b>${esc(title(c))} ${status}${c.tag ? ` <span class="pill pill--tag">${esc(c.tag)}</span>` : ''}</b>
        <span>${esc(c.variant || '')}${c.color ? ' · ' + esc(c.color) : ''}</span>
        <span>${esc((+c.km || 0).toLocaleString('en-IN'))} km · ${esc(c.fuel || '')} · ${esc(c.gear || '')} · ${esc(ownerLabel(+c.owner || 1))}</span>
        <span class="price">${esc(lakh(+c.price || 0))}${c.was ? ` <s class="muted">${esc(lakh(+c.was))}</s>` : ''}</span>
      </div>
      <div class="row__act">
        ${live && list.length > 1 ? `<div class="order"><button type="button" class="b b--ghost b--sm" data-act="up" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button type="button" class="b b--ghost b--sm" data-act="down" ${idx === list.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button></div>` : ''}
        <button type="button" class="b b--sm" data-act="edit">Edit</button>
        ${live ? '<button type="button" class="b b--ghost b--sm" data-act="hidden">Hide</button><button type="button" class="b b--ghost b--sm" data-act="sold">Mark sold</button>'
               : '<button type="button" class="b b--red b--sm" data-act="live">Show on website</button>'}
        ${live ? `<a class="b b--ghost b--sm" href="../car.html?id=${encodeURIComponent(c.id)}" target="_blank" rel="noopener">View ↗</a>` : ''}
        <button type="button" class="b b--ghost b--sm b--danger" data-act="delete">Delete</button>
      </div>
    </article>`;
  }
  function render() {
    const live = cars.filter(c => (c.status || 'live') === 'live');
    const off = cars.filter(c => c.status === 'hidden' || c.status === 'sold');
    $('#nLive').textContent = live.length; $('#nOff').textContent = off.length;
    const q = $('#qLive').value.trim().toLowerCase();
    const shown = q ? live.filter(c => `${title(c)} ${c.variant} ${c.color} ${c.fuel} ${c.body}`.toLowerCase().includes(q)) : live;
    $('#listLive').innerHTML = shown.length ? shown.map(c => row(c, q ? [] : live)).join('')
      : `<div class="empty">${q ? 'No cars match that search.' : 'No cars on the website yet. Press <b>+ Add a car</b> to list one.'}</div>`;
    $('#listOff').innerHTML = off.length ? off.map(c => row(c, off)).join('') : '<div class="empty">Nothing here. Hidden and sold cars will show up here.</div>';
  }
  $('#qLive').addEventListener('input', render);

  async function load() {
    try {
      const j = await api('list');
      cars = j.cars; render();
      $('#pwBanner').hidden = !j.defaultPassword;
    } catch (e) { toast(e.message, true); }
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('.row [data-act]'); if (!b) return;
    const id = b.closest('.row').dataset.id, c = cars.find(x => x.id === id), act = b.dataset.act;
    if (!c) return;
    if (act === 'edit') return openEditor(c);
    if (act === 'delete' && !confirm(`Delete the ${title(c)} for good? Its photos will be removed too.\n\nTip: use “Mark sold” or “Hide” to keep a record instead.`)) return;
    busy(b, true);
    try {
      let j;
      if (act === 'up' || act === 'down') {
        const live = cars.filter(x => (x.status || 'live') === 'live'), i = live.indexOf(c), other = live[act === 'up' ? i - 1 : i + 1];
        if (!other) return busy(b, false);
        j = await api('move', { id, swap: other.id });
      } else if (act === 'delete') j = await api('delete', { id });
      else j = await api('status', { id, status: act });
      cars = j.cars; render();
      toast({ hidden: 'Hidden from the website.', sold: 'Marked as sold and taken off the website.', live: 'Back on the website.', delete: 'Listing deleted.' }[act] || 'Saved.');
    } catch (err) { toast(err.message, true); busy(b, false); }
  });

  /* ---------- Editor ---------- */
  const sheet = $('#sheet'), form = $('#carForm');
  let editing = null, photos = [], dirty = false, uploads = 0;

  const chips = (name, opts, val) => `<div class="chips" role="radiogroup">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${String(val) === String(v) ? 'checked' : ''} /><span>${esc(l)}</span></label>`).join('')}</div>`;
  const field = (name, label, inner, hint = '') => `<div class="f" data-f="${name}"><span>${label}</span>${inner}${hint ? `<small>${hint}</small>` : ''}<span class="err" hidden></span></div>`;
  const years = (from, to, val, empty) => `${empty ? `<option value="">${empty}</option>` : ''}${Array.from({ length: to - from + 1 }, (_, i) => to - i).map(y => `<option ${+val === y ? 'selected' : ''}>${y}</option>`).join('')}`;

  function openEditor(c = null) {
    editing = c; dirty = false;
    const d = c || { status: 'live', owner: 1, seats: 5, fuel: 'Petrol', gear: 'Manual', reg: 'MP-09', features: [], notes: [] };
    photos = [...(d.photos || [])];
    const brandKnown = !d.brand || BRANDS[d.brand];
    const feats = new Set(d.features || []);
    const otherFeats = (d.features || []).filter(f => !FEATURES.includes(f));
    $('#sheetTitle').textContent = c ? `Edit ${title(c)}` : 'Add a car';
    $('#saveLive').textContent = c && c.status !== 'live' ? 'Save & show on website' : c ? 'Save changes' : 'Save & show on website';
    $('#saveHidden').textContent = c && c.status === 'live' ? 'Save & hide' : 'Save, keep hidden';
    $('#sheetBody').innerHTML = `
      <section class="grp" data-f="photos">
        <h3>Photos</h3><span class="hint">Add 4–10 clear photos: front, back, both sides, dashboard, seats. The first photo is the cover.</span>
        <label class="drop" id="drop"><svg viewBox="0 0 24 24"><path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></svg>
          <b>Tap to add photos</b><span class="hint">or drag them here · JPG, PNG or WebP</span>
          <input type="file" id="files" accept="image/*" multiple /></label>
        <div class="thumbs" id="thumbs"></div>
        <span class="err" hidden></span>
      </section>

      <section class="grp">
        <h3>The car</h3><span class="hint">This is what customers see first.</span>
        <div class="g2">
          ${field('brand', 'Make *', `<select name="brandSel"><option value="">Choose…</option>${Object.keys(BRANDS).map(b => `<option ${d.brand === b ? 'selected' : ''}>${b}</option>`).join('')}<option value="__other" ${!brandKnown ? 'selected' : ''}>Other…</option></select>
            <input name="brandOther" placeholder="Type the make" value="${!brandKnown ? esc(d.brand) : ''}" ${brandKnown ? 'hidden' : ''} />`)}
          ${field('model', 'Model *', `<input name="model" list="models" placeholder="e.g. Swift" value="${esc(d.model)}" autocomplete="off" /><datalist id="models"></datalist>`)}
        </div>
        <div class="g2">
          ${field('variant', 'Variant', `<input name="variant" placeholder="e.g. VXi AMT" value="${esc(d.variant)}" />`)}
          ${field('year', 'Year of manufacture *', `<select name="year">${years(1995, YEAR, d.year, 'Choose…')}</select>`)}
        </div>
        <div class="g2">
          ${field('price', 'Price *', `<div class="money"><input name="price" inputmode="numeric" placeholder="e.g. 395000" value="${esc(d.price || '')}" /></div>`, '<span id="priceSay">Customers will see the price in lakh.</span>')}
          ${field('was', 'Old price (optional)', `<div class="money"><input name="was" inputmode="numeric" placeholder="Only if you've dropped the price" value="${esc(d.was || '')}" /></div>`, 'Shows the old price crossed out and “Save ₹…”.')}
        </div>
        <div class="g2">
          ${field('km', 'Kilometres driven *', `<input name="km" inputmode="numeric" placeholder="e.g. 58400" value="${esc(d.km ?? '')}" />`)}
          ${field('color', 'Colour', `<input name="color" placeholder="e.g. Silky Silver" value="${esc(d.color)}" />`)}
        </div>
        ${field('fuel', 'Fuel *', chips('fuel', ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'].map(v => [v, v]), d.fuel))}
        ${field('gear', 'Gearbox *', chips('gear', [['Manual', 'Manual'], ['Automatic', 'Automatic']], d.gear))}
        ${field('owner', 'Owners *', chips('owner', [[1, '1st owner'], [2, '2nd owner'], [3, '3rd owner'], [4, '4th or more']], d.owner))}
        ${field('body', 'Body type *', chips('body', ['Hatchback', 'Sedan', 'SUV', 'MUV'].map(v => [v, v]), d.body))}
        ${field('seats', 'Seats *', chips('seats', [4, 5, 6, 7, 8].map(v => [v, v]), d.seats))}
      </section>

      <section class="grp">
        <h3>Registration &amp; insurance</h3>
        <div class="g2">
          ${field('reg', 'RTO code', `<input name="reg" placeholder="MP-09" value="${esc(d.reg)}" maxlength="5" autocapitalize="characters" />`, 'Just the state and RTO, e.g. MP-09. Not the full number.')}
          ${field('regYear', 'Year of registration', `<select name="regYear">${years(1995, YEAR, d.regYear || d.year, 'Same as manufacture')}</select>`)}
        </div>
        <div class="g2">
          ${field('insurance', 'Insurance', `<select name="insurance">${['', 'Comprehensive', 'Zero depreciation', 'Third party', 'Expired'].map(v => `<option value="${v}" ${d.insurance === v ? 'selected' : ''}>${v || 'Not sure'}</option>`).join('')}</select>`)}
          ${field('insuranceTill', 'Insurance valid till', `<input name="insuranceTill" placeholder="e.g. Mar 2027" value="${esc(d.insuranceTill)}" />`)}
        </div>
      </section>

      <details class="grp" ${c ? 'open' : ''}>
        <summary>More details (optional)</summary>
        <div class="g3 keep">
          ${field('engine', 'Engine (cc)', `<input name="engine" inputmode="numeric" placeholder="1197" value="${esc(d.engine ?? '')}" />`)}
          ${field('power', 'Power (bhp)', `<input name="power" inputmode="numeric" placeholder="82" value="${esc(d.power ?? '')}" />`)}
          ${field('mileage', 'Mileage', `<input name="mileage" inputmode="decimal" placeholder="21.2" value="${esc(d.mileage ?? '')}" />`)}
        </div>
        ${field('tag', 'Label on the photo', `<select name="tag">${TAGS.map(t => `<option value="${t}" ${(d.tag || '') === t ? 'selected' : ''}>${t || 'No label'}</option>`).join('')}</select>`)}
        <div class="f"><span>Features</span><div class="checks">${FEATURES.map(f => `<label><input type="checkbox" name="feat" value="${esc(f)}" ${feats.has(f) ? 'checked' : ''} />${esc(f)}</label>`).join('')}</div></div>
        ${field('featOther', 'Other features', `<textarea name="featOther" placeholder="One per line">${esc(otherFeats.join('\n'))}</textarea>`)}
        ${field('notes', 'Inspection notes', `<textarea name="notes" placeholder="One per line, e.g.&#10;Original paint&#10;Tyres 70% left">${esc((d.notes || []).join('\n'))}</textarea>`, 'Shown to customers in the inspection report.')}
      </details>`;

    const F = n => form.elements[n];
    const fillModels = () => {
      const b = F('brandSel').value;
      $('#models').innerHTML = (BRANDS[b] || []).map(m => `<option value="${esc(m)}">`).join('');
      F('brandOther').hidden = b !== '__other';
      if (b === '__other') F('brandOther').focus();
    };
    fillModels();
    F('brandSel').addEventListener('change', fillModels);
    const say = () => { const p = +digits(F('price').value); $('#priceSay').innerHTML = p >= 20000 ? `Customers will see <b>${lakh(p)}</b>.` : 'Customers will see the price in lakh.'; };
    say();
    ['price', 'was', 'km', 'engine', 'power'].forEach(n => F(n).addEventListener('input', () => { const v = digits(F(n).value); F(n).value = v ? (+v).toLocaleString('en-IN') : ''; if (n === 'price') say(); }));
    ['price', 'was', 'km'].forEach(n => { if (F(n).value) F(n).value = (+digits(F(n).value)).toLocaleString('en-IN'); });
    F('year').addEventListener('change', () => {
      const y = +F('year').value || 1995, cur = F('regYear').value;
      F('regYear').innerHTML = years(y, YEAR, cur && +cur >= y ? cur : '', 'Same as manufacture');
    });
    F('year').dispatchEvent(new Event('change'));
    if (d.regYear && d.regYear !== d.year) F('regYear').value = d.regYear;
    F('reg').addEventListener('input', () => { let v = F('reg').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length > 2) v = v.slice(0, 2) + '-' + v.slice(2, 4); F('reg').value = v; });

    const drop = $('#drop');
    $('#files').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
    paintThumbs();
    clearErrors();
    sheet.hidden = false; document.body.style.overflow = 'hidden';
    $('.sheet__body').scrollTop = 0;
  }

  function closeEditor(force = false) {
    if (!force && (dirty || uploads) && !confirm('Close without saving? Your changes will be lost.')) return;
    sheet.hidden = true; document.body.style.overflow = ''; editing = null;
  }
  const touched = e => { dirty = true; const f = e.target.closest('[data-f]'); if (f && f.classList.contains('is-bad')) setErr(f.dataset.f, ''); };
  form.addEventListener('input', touched);
  form.addEventListener('change', touched);
  $$('[data-close]', sheet).forEach(b => b.addEventListener('click', () => closeEditor()));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeEditor(); });
  $('#addCar').addEventListener('click', () => openEditor());

  /* Photos: shrink in the browser (phones take 5–12 MB photos), then upload one by one */
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const s = Math.min(1, 1600 / im.naturalWidth, 1200 / im.naturalHeight);
        const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        cv.toBlob(b => (b ? resolve(b) : reject(new Error('Could not read that photo.'))), 'image/jpeg', 0.86);
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`“${file.name}” isn't a photo this browser can read.`)); };
      im.src = url;
    });
  }
  async function addFiles(list) {
    const files = [...list].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    if (!files.length) return toast('Please choose photos (JPG, PNG or WebP).', true);
    dirty = true;
    for (const f of files) {
      uploads++; paintThumbs();
      try {
        const blob = await shrink(f);
        const fd = new FormData();
        fd.append('photo', blob, 'photo.jpg');
        fd.append('hint', `${form.elements.year.value} ${form.elements.model.value}`);
        const j = await api('upload', null, { form: fd });
        photos.push(j.url);
      } catch (e) { toast(e.message, true); }
      uploads--; paintThumbs();
    }
    setErr('photos', '');
  }
  function paintThumbs() {
    $('#thumbs').innerHTML = photos.map((p, i) => `<div class="th" data-i="${i}"><img src="${esc(pic(p))}" alt="Photo ${i + 1}" />${i === 0 ? '<span class="th__cover">Cover</span>' : ''}
      <div class="th__bar">${i ? '<button type="button" data-ph="cover" title="Make this the cover">★ Cover</button><button type="button" data-ph="left" aria-label="Move left">←</button>' : ''}${i < photos.length - 1 ? '<button type="button" data-ph="right" aria-label="Move right">→</button>' : ''}<button type="button" class="rm" data-ph="rm">Remove</button></div></div>`).join('')
      + Array.from({ length: uploads }, () => '<div class="th is-up">Uploading…</div>').join('');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    const i = +b.closest('.th').dataset.i, act = b.dataset.ph;
    if (act === 'rm') photos.splice(i, 1);
    else if (act === 'cover') photos.unshift(photos.splice(i, 1)[0]);
    else { const j = act === 'left' ? i - 1 : i + 1; [photos[i], photos[j]] = [photos[j], photos[i]]; }
    dirty = true; paintThumbs();
  });

  /* Saving */
  function setErr(name, msg) {
    const f = $(`[data-f="${name}"]`, form); if (!f) return;
    f.classList.toggle('is-bad', !!msg);
    const e = $(':scope > .err', f); if (e) { e.textContent = msg; e.hidden = !msg; }
  }
  function clearErrors() { $$('[data-f]', form).forEach(f => setErr(f.dataset.f, '')); $('#formMsg').textContent = ''; }
  function collect(status) {
    const F = n => form.elements[n], radio = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
    const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
    const brand = F('brandSel').value === '__other' ? F('brandOther').value.trim() : F('brandSel').value;
    return {
      id: editing ? editing.id : '', status, brand, model: F('model').value.trim(), variant: F('variant').value.trim(),
      year: F('year').value, price: digits(F('price').value), was: digits(F('was').value), km: digits(F('km').value),
      fuel: radio('fuel'), gear: radio('gear'), owner: radio('owner'), body: radio('body'), seats: radio('seats'), color: F('color').value.trim(),
      reg: F('reg').value.trim(), regYear: F('regYear').value || F('year').value, insurance: F('insurance').value, insuranceTill: F('insuranceTill').value.trim(),
      engine: digits(F('engine').value), power: digits(F('power').value), mileage: F('mileage').value.replace(/[^\d.]/g, ''), tag: F('tag').value,
      features: [...$$('input[name="feat"]:checked', form).map(i => i.value), ...lines(F('featOther').value)],
      notes: lines(F('notes').value), photos,
    };
  }
  async function save(status, btn) {
    if (uploads) return toast('Please wait for the photos to finish uploading.', true);
    clearErrors();
    const car = collect(status), isNew = !editing;
    busy(btn, true);
    try {
      const j = await api('save', { car });
      cars = j.cars; render(); dirty = false; closeEditor(true);
      toast(status !== 'live' ? `${title(j.car)} saved and hidden from the website.` : isNew ? `${title(j.car)} is now live on the website.` : `Saved. The ${title(j.car)} is updated on the website.`);
      if (isNew) go(status === 'live' ? 'live' : 'off');
    } catch (e) {
      $('#formMsg').textContent = e.message;
      if (e.fields) {
        Object.entries(e.fields).forEach(([k, m]) => setErr(k === 'regYear' ? 'regYear' : k, m));
        const first = $('.is-bad', form); if (first) { if (first.closest('details')) first.closest('details').open = true; first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      }
    }
    busy(btn, false);
  }
  form.addEventListener('submit', e => { e.preventDefault(); save('live', $('#saveLive')); });
  $('#saveHidden').addEventListener('click', () => save('hidden', $('#saveHidden')));

  /* ---------- Enquiries ---------- */
  async function loadLeads() {
    const box = $('#leads');
    box.innerHTML = '<div class="empty">Loading…</div>';
    try {
      const { leads } = await api('leads');
      box.innerHTML = leads.length ? leads.map(l => {
        const kind = /sell/i.test(l.type) ? 'sell' : /test/i.test(l.type) ? 'test' : 'news';
        const [d, t] = String(l.at).split(' ');
        const when = d ? new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
        return `<article class="lead"><div class="lead__when"><b>${esc(when)}</b>${esc(t || '')} · ${esc(l.ref)}</div>
          <div class="lead__who"><span class="type type--${kind}">${esc(l.type)}</span><br /><b>${esc(l.name || l.email || '—')}</b>${l.mobile ? ` · +91 ${esc(l.mobile)}` : ''}<p>${esc(l.details)}</p></div>
          <div class="lead__act">${l.mobile ? `<a class="b b--sm" href="tel:+91${esc(l.mobile)}">Call</a><a class="b b--sm" href="https://wa.me/91${esc(l.mobile)}" target="_blank" rel="noopener">WhatsApp</a>` : l.email ? `<a class="b b--sm" href="mailto:${esc(l.email)}">Email</a>` : ''}</div></article>`;
      }).join('') : '<div class="empty">No enquiries yet. Test drives, sell requests and sign-ups from the website will appear here.</div>';
    } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
  }
  $('#reloadLeads').addEventListener('click', loadLeads);

  /* ---------- Password ---------- */
  $('#pwForm').addEventListener('submit', async e => {
    e.preventDefault();
    const m = $('#pwMsg'), btn = $('button[type="submit"]', e.target);
    m.classList.remove('is-err');
    const old = $('#pwOld').value, n1 = $('#pwNew').value, n2 = $('#pwNew2').value;
    if (n1.length < 8) { m.textContent = 'Use at least 8 characters.'; return m.classList.add('is-err'); }
    if (n1 !== n2) { m.textContent = "The two new passwords don't match."; return m.classList.add('is-err'); }
    busy(btn, true);
    try { await api('password', { old, new: n1 }); m.textContent = 'Password changed. Use the new one next time you sign in.'; e.target.reset(); $('#pwBanner').hidden = true; }
    catch (err) { m.textContent = err.message; m.classList.add('is-err'); }
    busy(btn, false);
  });

  addEventListener('beforeunload', e => { if (!sheet.hidden && (dirty || uploads)) { e.preventDefault(); e.returnValue = ''; } });
  load();
})();
