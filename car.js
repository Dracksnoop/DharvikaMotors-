/* Dharvika Motors — single car page (car.html?id=…) */
(() => {
  const { $, $$, esc, card, carTitle, reduced, openModal, toast } = window.SHOP;
  const { CARS, CREDITS, inr, short, lakh, emi, mileageUnit, ownerLabel, img, photos, wish, WA } = window.DM;
  const id = new URLSearchParams(location.search).get('id');
  const c = CARS.find(x => x.id === id);

  if (!c) {
    $('.cd-top .container').innerHTML = `<div class="empty" style="margin:40px 0"><h2>We couldn't find that car.</h2><p>It may have been sold. Here's everything else we have in stock.</p><div class="empty__ctas"><a class="btn btn--red" href="cars.html">See all cars</a></div></div>`;
    $$('.tabs, main > .container, .mbar').forEach(el => el.remove());
    return;
  }

  const title = `${c.year} ${c.name}`;
  document.title = `Used ${title} ${c.variant} — ${lakh(c.price)} | Dharvika Motors, Indore`;
  const check = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>';

  /* ---------- Search engines: this car's own address, description and listing data ---------- */
  (() => {
    const canon = document.querySelector('link[rel=canonical]');
    const site = canon ? new URL(canon.href).origin : location.origin;
    const url = `${site}/car.html?id=${encodeURIComponent(c.id)}`;
    const abs = p => new URL(p, site + '/').href;
    const desc = `Certified used ${title} ${c.variant}, ${c.km.toLocaleString('en-IN')} km, ${c.fuel}, ${ownerLabel(c.owner)}, for ${lakh(c.price)} at Dharvika Motors, Indore. 212-point inspected, 7-day money-back.`;
    const set = (sel, attr, v) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, v); };
    set('link[rel=canonical]', 'href', url);
    set('meta[name=description]', 'content', desc);
    set('meta[property="og:url"]', 'content', url);
    set('meta[property="og:title"]', 'content', document.title);
    set('meta[property="og:description"]', 'content', desc);
    set('meta[property="og:image"]', 'content', abs(img(c.id)));
    set('meta[name="twitter:title"]', 'content', document.title);
    set('meta[name="twitter:description"]', 'content', desc);
    set('meta[name="twitter:image"]', 'content', abs(img(c.id)));
    const fuelType = { Petrol: 'Petrol', Diesel: 'Diesel', CNG: 'CNG', Electric: 'Electric' }[c.fuel] || c.fuel;
    const data = {
      '@context': 'https://schema.org', '@type': ['Car', 'Product'],
      name: `${title} ${c.variant}`, url, description: desc,
      image: photos(c.id).map(abs), brand: { '@type': 'Brand', name: c.brand }, model: c.model,
      vehicleModelDate: String(c.year), modelDate: String(c.year), bodyType: c.body, color: c.color || undefined,
      fuelType, vehicleTransmission: c.gear, numberOfPreviousOwners: c.owner, seatingCapacity: c.seats || undefined,
      mileageFromOdometer: { '@type': 'QuantitativeValue', value: c.km, unitCode: 'KMT' },
      itemCondition: 'https://schema.org/UsedCondition',
      offers: {
        '@type': 'Offer', url, price: c.price, priceCurrency: 'INR',
        availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/UsedCondition',
        seller: { '@id': `${site}/#dealer` },
      },
    };
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.textContent = JSON.stringify(data);
    document.head.appendChild(tag);
  })();

  /* ---------- Top ---------- */
  $('#crumbs').insertAdjacentHTML('beforeend', `<span>›</span><a href="cars.html?brand=${encodeURIComponent(c.brand)}">Used ${esc(c.brand)}</a><span>›</span><span aria-current="page">${esc(`${c.year} ${c.model}`)}</span>`);
  const im = $('#galImg'); im.alt = `${title} ${c.variant}`;
  $('#galTag').innerHTML = `<span>${check} Dharvika Assured</span>${c.tag ? `<span class="is-red">${esc(c.tag)}</span>` : ''}`;
  const cr = CREDITS[c.id];

  // Photo gallery: arrows, thumbnails, swipe, keyboard
  const pics = photos(c.id);
  let cur = 0;
  const many = pics.length > 1;
  ['#galPrev', '#galNext', '#galCount', '#galThumbs'].forEach(s => ($(s).hidden = !many));
  $('#galThumbs').innerHTML = pics.map((p, i) => `<button type="button" data-i="${i}" aria-label="Photo ${i + 1} of ${pics.length}"><img src="${esc(p)}" alt="" loading="lazy" /></button>`).join('');
  function show(i) {
    cur = (i + pics.length) % pics.length;
    im.src = pics[cur];
    $('#galCount').textContent = `${cur + 1} / ${pics.length}`;
    $$('#galThumbs button').forEach((b, k) => b.setAttribute('aria-current', String(k === cur)));
    const stock = pics[cur].startsWith('assets/cars/');
    $('#galCredit').innerHTML = cr && stock ? `Photo: <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.a)}</a>, ${esc(cr.l)} · Representative image of this model.` : '';
    if (!lb.hidden) { $('#lbImg').src = pics[cur]; $('#lbCap').textContent = `${title} ${c.variant}${many ? ` · ${cur + 1} / ${pics.length}` : ''}`; }
    const t = $(`#galThumbs [data-i="${cur}"]`); if (t && many) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  $('#galThumbs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); });
  $('#galPrev').addEventListener('click', () => show(cur - 1));
  $('#galNext').addEventListener('click', () => show(cur + 1));
  const waMsg = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  $('#galStrip').innerHTML = `
    <div><b>212 / 212</b>checks passed</div>
    <div><b>${c.km.toLocaleString('en-IN')} km</b>on the odometer</div>
    <div><b>${ownerLabel(c.owner)}</b>${c.reg} registration</div>
    <a href="${waMsg(`Hi Dharvika Motors, can I get a video walkaround of the ${title} ${c.variant} (${lakh(c.price)})?`)}" target="_blank" rel="noopener"><b>Video tour ▸</b>Ask on WhatsApp</a>`;

  $('#bBrand').innerHTML = `${esc(c.brand)} <i></i> ${esc(c.body)} <i></i> ${c.seats} seats`;
  $('#bTitle').innerHTML = `${esc(carTitle(c))}<span>${esc(c.variant)}</span>`;
  $('#bSpecs').innerHTML = [`${c.km.toLocaleString('en-IN')} km`, c.fuel, c.gear, ownerLabel(c.owner), c.reg].map(s => `<li>${esc(s)}</li>`).join('');
  $('#bPrice').textContent = lakh(c.price);
  if (c.was) {
    $('#bWas').textContent = lakh(c.was); $('#bWas').hidden = false;
    $('#bSave').textContent = `You save ${inr(c.was - c.price)}`; $('#bSave').hidden = false;
  }
  $('#bEmi').textContent = inr(Math.round(emi(c.price) / 100) * 100);
  $('#bWa').href = waMsg(`Hi Dharvika Motors, I'm interested in the ${title} ${c.variant} listed at ${lakh(c.price)}. Is it available?`);
  $('#mPrice').textContent = lakh(c.price);
  $('#mName').textContent = `${title}`;

  // wishlist + share
  const wishBtn = $('#wishBtn'); wishBtn.dataset.wish = c.id; wishBtn.setAttribute('aria-pressed', wish.has(c.id));
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: `${title} — Dharvika Motors`, text: `${title} ${c.variant} for ${lakh(c.price)} at Dharvika Motors, Indore`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); toast('Link copied'); }
    } catch (e) { /* cancelled */ }
  });

  // zoom + lightbox
  const main = $('#galMain'), lb = $('#lb');
  if (matchMedia('(hover: hover)').matches && !reduced) {
    main.addEventListener('mousemove', e => {
      const r = main.getBoundingClientRect();
      im.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
      im.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    main.addEventListener('mouseenter', () => main.classList.add('is-zoom'));
    main.addEventListener('mouseleave', () => main.classList.remove('is-zoom'));
  }
  const openLb = () => { $('#lbImg').alt = im.alt; lb.hidden = false; ['#lbPrev', '#lbNext'].forEach(s => ($(s).hidden = !many)); show(cur); document.body.style.overflow = 'hidden'; $('#lbX').focus(); };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; main.focus(); };
  let swiped = false;
  main.addEventListener('click', () => { if (!swiped) openLb(); swiped = false; });
  main.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(); } });
  lb.addEventListener('click', e => { if (e.target.closest('.lb__nav')) return; closeLb(); });
  $('#lbPrev').addEventListener('click', () => show(cur - 1));
  $('#lbNext').addEventListener('click', () => show(cur + 1));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lb.hidden) closeLb();
    if (!many || /input|textarea|select/i.test((document.activeElement || {}).tagName || '')) return;
    if (!lb.hidden || main.contains(document.activeElement) || document.activeElement === document.body) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    }
  });
  // swipe between photos on touch screens
  [main, lb].forEach(el => {
    let x0 = null, y0 = 0;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 === null || !many) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; show(cur + (dx < 0 ? 1 : -1)); setTimeout(() => (swiped = false), 400); }
    }, { passive: true });
  });
  show(0);

  /* ---------- Sections ---------- */
  const ico = {
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    road: '<svg viewBox="0 0 24 24"><path d="M5 21 9 3M19 21 15 3M12 6v2M12 11v2M12 16v2"/></svg>',
    fuel: '<svg viewBox="0 0 24 24"><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 8h4M14 9h2.5A1.5 1.5 0 0 1 18 10.5V17a1.5 1.5 0 0 0 3 0V8.5L18 5"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    plate: '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 12h3M11 12h7"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/></svg>',
    seat: '<svg viewBox="0 0 24 24"><path d="M7 3h5a2 2 0 0 1 2 2v9H9a2 2 0 0 1-2-2zM9 14l-1 7M14 14h3a2 2 0 0 1 2 2v5"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  };
  const facts = [
    [ico.cal, 'Registration year', c.regYear], [ico.road, 'Kilometres', `${c.km.toLocaleString('en-IN')} km`], [ico.fuel, 'Fuel', c.fuel],
    [ico.gear, 'Transmission', c.gear], [ico.user, 'Ownership', ownerLabel(c.owner)], [ico.plate, 'Registration', c.reg],
    [ico.shield, 'Insurance', c.insurance ? `${c.insurance}${c.insuranceTill ? ` · till ${c.insuranceTill}` : ''}` : 'Ask us'], [ico.seat, 'Seats', c.seats], [ico.drop, 'Colour', c.color || '—'], [ico.pin, 'Location', 'Telephone Square, Indore'],
  ];
  $('#facts').innerHTML = facts.map(([i, k, v]) => `<div>${i}<span>${k}</span><b>${esc(v)}</b></div>`).join('');

  const spec = [
    ['Make', c.brand], ['Model', c.model], ['Variant', c.variant], ['Model year', c.year], ['Body type', c.body],
    ['Engine', c.engine ? `${c.engine.toLocaleString('en-IN')} cc` : '—'], ['Max power', c.power ? `${c.power} bhp` : '—'], ['Claimed mileage', c.mileage ? `${c.mileage} ${mileageUnit(c)}` : '—'],
    ['Fuel', c.fuel], ['Transmission', c.gear], ['Seating', `${c.seats} seats`], ['Colour', c.color || '—'],
  ];
  $('#specTable').innerHTML = `<tbody>${spec.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody>`;
  $('#featCount').textContent = `(${c.features.length})`;
  $('#feats').innerHTML = c.features.map(f => `<li>${esc(f)}</li>`).join('');

  const CHECKS = [['Engine & transmission', 48], ['Body & paint', 42], ['Electricals', 36], ['Suspension & steering', 31], ['Interior & comfort', 29], ['Tyres & brakes', 26]];
  $('#inspList').innerHTML = CHECKS.map(([k, n], i) => `<div class="irow" style="--d:${i * .12}s"><b>${k}</b><span>${n}/${n} passed</span><i></i></div>`).join('');
  $('#notes').innerHTML = c.notes.map(n => `<span>${esc(n)}</span>`).join('');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .25 });
  io.observe($('#insp'));

  /* ---------- EMI ---------- */
  const fDown = $('#fDown'), fRate = $('#fRate'), ten = $('#fTen');
  let months = 60;
  const fill = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
  const moveInd = () => { const b = $('.is-active', ten), ind = $('.seg__ind', ten); ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; };
  function calc() {
    const down = +fDown.value / 100, rate = +fRate.value / 100;
    const loan = c.price * (1 - down), m = emi(c.price, down, rate, months);
    $('#fDownOut').textContent = `${fDown.value}% · ${short(c.price * down)}`;
    $('#fRateOut').textContent = `${fRate.value}%`;
    $('#fEmi').textContent = inr(Math.round(m / 100) * 100);
    $('#fLoan').textContent = `Loan ${short(loan)} · total interest ${short(m * months - loan)}`;
    fill(fDown); fill(fRate);
  }
  [fDown, fRate].forEach(el => el.addEventListener('input', calc));
  $$('button', ten).forEach(b => b.addEventListener('click', () => { $$('button', ten).forEach(x => x.classList.toggle('is-active', x === b)); months = +b.dataset.m; moveInd(); calc(); }));
  calc(); requestAnimationFrame(moveInd); addEventListener('resize', moveInd);
  if (document.fonts) document.fonts.ready.then(moveInd);

  /* ---------- Similar ---------- */
  const sim = CARS.filter(x => x.id !== c.id)
    .map(x => ({ x, s: (x.body === c.body ? 0 : 1) + Math.abs(x.price - c.price) / c.price + (x.brand === c.brand ? -.2 : 0) }))
    .sort((a, b) => a.s - b.s).slice(0, 8).map(o => o.x);
  $('#sim').innerHTML = sim.map((x, i) => card(x, i)).join('');
  const simEl = $('#sim');
  $('#simPrev').addEventListener('click', () => simEl.scrollBy({ left: -simEl.clientWidth * .7, behavior: 'smooth' }));
  $('#simNext').addEventListener('click', () => simEl.scrollBy({ left: simEl.clientWidth * .7, behavior: 'smooth' }));

  /* ---------- Tabs scrollspy ---------- */
  const tabs = $$('#tabs a'), bar = $('#tabsBar');
  const setTab = a => { tabs.forEach(t => t.classList.toggle('is-on', t === a)); bar.style.width = a.offsetWidth + 'px'; bar.style.transform = `translateX(${a.offsetLeft}px)`; const box = $('#tabs'); if (a.offsetLeft < box.scrollLeft || a.offsetLeft + a.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); };
  const spy = () => {
    let cur = tabs[0];
    tabs.forEach(a => { const s = $(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < 220) cur = a; });
    setTab(cur);
    // mobile buy bar once the main CTA scrolls away
    const cta = $('.buy__ctas').getBoundingClientRect();
    $('#mbar').classList.toggle('is-on', cta.bottom < 60);
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

  /* ---------- Test drive ---------- */
  const modal = $('#tdModal'), form = $('#tdm');
  $('#tdmCar').innerHTML = `<img src="${img(c.id)}" alt="" /><div><b>${esc(title)}</b><span>${esc(c.variant)} · ${lakh(c.price)}</span></div>`;
  const today = new Date(); const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $('#tdDate').min = iso(today); $('#tdDate').value = iso(new Date(today.getTime() + 864e5));
  $('#tdMobile').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });
  $$('[data-td]').forEach(b => b.addEventListener('click', () => { form.hidden = false; $('#tdDone').hidden = true; openModal(modal); }));
  form.addEventListener('input', e => { const w = e.target.closest('.in'); if (w) w.classList.remove('is-invalid'); $('#tdErr').textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#tdName').value.trim(), mobile = $('#tdMobile').value, date = $('#tdDate').value;
    const bad = [[name.length < 2, '#tdName', 'Tell us your name.'], [!/^[6-9]\d{9}$/.test(mobile), '#tdMobile', 'Enter a valid 10-digit mobile number.'], [!date, '#tdDate', 'Pick a date.']].filter(b => b[0]);
    $$('.in', form).forEach(w => w.classList.remove('is-invalid'));
    if (bad.length) { bad.forEach(b => $(b[1]).closest('.in').classList.add('is-invalid')); $('#tdErr').textContent = bad[0][2]; $(bad[0][1]).focus(); return; }
    const where = $('input[name="where"]:checked', form).value, slot = $('#tdSlot').value;
    const nice = new Date(date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    const btn = $('button[type="submit"]', form);
    SHOP.busy(btn, true);
    let ref;
    try { ({ ref } = await SHOP.sendLead('test-drive', { car: `${title} ${c.variant} (${lakh(c.price)}) · id ${c.id}`, name, mobile, date, slot, where }, form)); }
    catch (err) { SHOP.busy(btn, false); $('#tdErr').textContent = SHOP.leadFail; return; }
    SHOP.busy(btn, false);
    $('#tdDoneMsg').textContent = `${name.split(' ')[0]}, we'll have the ${c.model} ready on ${nice}, ${slot.toLowerCase()} — ${where.startsWith('Showroom') ? 'at our Telephone Square showroom' : 'at your place'}. We'll call you on +91 ${mobile} to confirm. Ref ${ref}.`;
    $('#tdDoneWa').href = waMsg(`Hi Dharvika Motors, I'd like to test drive the ${title} ${c.variant} (${lakh(c.price)}).\nDate: ${nice}, ${slot}\nWhere: ${where}\nName: ${name}\nMobile: +91 ${mobile}`);
    form.hidden = true; $('#tdDone').hidden = false;
  });
})();
