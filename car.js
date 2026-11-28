/* Dharvika Motors — single car page (car.html?id=…) */
(() => {
  const { $, $$, esc, card, reduced, openModal } = window.SHOP;
  const { CARS, CREDITS, inr, short, emi, ownerLabel, img, wish, WA } = window.DM;
  const id = new URLSearchParams(location.search).get('id');
  const c = CARS.find(x => x.id === id);

  if (!c) {
    $('.cd-top .container').innerHTML = `<div class="empty" style="margin:40px 0"><h2>We couldn't find that car.</h2><p>It may have been sold. Here's everything else we have in stock.</p><div class="empty__ctas"><a class="btn btn--dark" href="cars.html"><span>See all cars</span></a></div></div>`;
    $$('.tabs, main > .container, .mbar').forEach(el => el.remove());
    return;
  }

  const title = `${c.year} ${c.name}`;
  document.title = `${title} ${c.variant} — ${short(c.price)} | Dharvika Motors, Indore`;
  const check = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>';

  /* ---------- Top ---------- */
  $('#crumbs').insertAdjacentHTML('beforeend', `<span>/</span><a href="cars.html?brand=${encodeURIComponent(c.brand)}">${esc(c.brand)}</a><span>/</span><span aria-current="page">${esc(c.model)}</span>`);
  const im = $('#galImg'); im.src = img(c.id); im.alt = `${title} ${c.variant}`;
  $('#galTag').innerHTML = `<span>${check} 212-point checked</span>${c.tag ? `<span class="is-red mono">${c.tag}</span>` : ''}`;
  const cr = CREDITS[c.id];
  $('#galCredit').innerHTML = cr ? `Photo: <a href="${cr.u}" target="_blank" rel="noopener">${esc(cr.a)}</a>, ${esc(cr.l)} · Representative image of this model.` : '';
  const waMsg = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  $('#galStrip').innerHTML = `
    <div><b>212 / 212</b>checks passed</div>
    <div><b>${c.km.toLocaleString('en-IN')} km</b>on the odometer</div>
    <div><b>${ownerLabel(c.owner)}</b>${c.reg} registration</div>
    <a href="${waMsg(`Hi Dharvika Motors, can I get a video walkaround of the ${title} ${c.variant} (${short(c.price)})?`)}" target="_blank" rel="noopener"><b>Video tour</b>Ask on WhatsApp →</a>`;

  $('#bBrand').innerHTML = `${esc(c.brand)} <i></i> ${c.year} <i></i> ${esc(c.body)}`;
  $('#bTitle').innerHTML = `${esc(c.model)}<span>${esc(c.variant)}</span>`;
  $('#bSpecs').innerHTML = [`${c.km.toLocaleString('en-IN')} km`, c.fuel, c.gear, ownerLabel(c.owner), c.reg].map(s => `<li>${esc(s)}</li>`).join('');
  $('#bPrice').textContent = short(c.price);
  $('#bEmi').textContent = inr(Math.round(emi(c.price) / 100) * 100);
  $('#bWa').href = waMsg(`Hi Dharvika Motors, I'm interested in the ${title} ${c.variant} listed at ${short(c.price)}. Is it available?`);
  $('#mPrice').textContent = short(c.price);
  $('#mName').textContent = `${title}`;

  // wishlist + share
  const wishBtn = $('#wishBtn'); wishBtn.dataset.wish = c.id; wishBtn.setAttribute('aria-pressed', wish.has(c.id));
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: `${title} — Dharvika Motors`, text: `${title} ${c.variant} for ${short(c.price)} at Dharvika Motors, Indore`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); toast('Link copied'); }
    } catch (e) { /* cancelled */ }
  });
  function toast(t) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
    Object.assign(el.style, { position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', zIndex: 200, padding: '10px 16px', borderRadius: '8px', background: 'var(--k-900)', color: 'var(--paper)', fontSize: '.86rem' });
    document.body.append(el); setTimeout(() => el.remove(), 2200);
  }

  // zoom + lightbox
  const main = $('#galMain');
  if (matchMedia('(hover: hover)').matches && !reduced) {
    main.addEventListener('mousemove', e => {
      const r = main.getBoundingClientRect();
      im.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
      im.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    main.addEventListener('mouseenter', () => main.classList.add('is-zoom'));
    main.addEventListener('mouseleave', () => main.classList.remove('is-zoom'));
  }
  const lb = $('#lb');
  const openLb = () => { $('#lbImg').src = img(c.id); $('#lbImg').alt = im.alt; $('#lbCap').textContent = `${title} ${c.variant}`; lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbX').focus(); };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; main.focus(); };
  main.addEventListener('click', openLb);
  main.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(); } });
  lb.addEventListener('click', closeLb);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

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
    [ico.shield, 'Insurance', `${c.insurance} · till ${c.insuranceTill}`], [ico.seat, 'Seats', c.seats], [ico.drop, 'Colour', c.color], [ico.pin, 'Location', 'Telephone Square, Indore'],
  ];
  $('#facts').innerHTML = facts.map(([i, k, v]) => `<div>${i}<span>${k}</span><b>${esc(v)}</b></div>`).join('');

  const spec = [
    ['Make', c.brand], ['Model', c.model], ['Variant', c.variant], ['Model year', c.year], ['Body type', c.body],
    ['Engine', `${c.engine.toLocaleString('en-IN')} cc`], ['Max power', `${c.power} bhp`], ['Claimed mileage', `${c.mileage} km/l`],
    ['Fuel', c.fuel], ['Transmission', c.gear], ['Seating', `${c.seats} seats`], ['Colour', c.color],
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
    tabs.forEach(a => { const s = $(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < 180) cur = a; });
    setTab(cur);
    // mobile buy bar once the main CTA scrolls away
    const cta = $('.buy__ctas').getBoundingClientRect();
    $('#mbar').classList.toggle('is-on', cta.bottom < 60);
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

  /* ---------- Test drive ---------- */
  const modal = $('#tdModal'), form = $('#tdm');
  $('#tdmCar').innerHTML = `<img src="${img(c.id)}" alt="" /><div><b>${esc(title)}</b><span>${esc(c.variant)} · ${short(c.price)}</span></div>`;
  const today = new Date(); const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $('#tdDate').min = iso(today); $('#tdDate').value = iso(new Date(today.getTime() + 864e5));
  $('#tdMobile').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });
  $$('[data-td]').forEach(b => b.addEventListener('click', () => { form.hidden = false; $('#tdDone').hidden = true; openModal(modal); }));
  form.addEventListener('input', e => { const w = e.target.closest('.in'); if (w) w.classList.remove('is-invalid'); $('#tdErr').textContent = ''; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#tdName').value.trim(), mobile = $('#tdMobile').value, date = $('#tdDate').value;
    const bad = [[name.length < 2, '#tdName', 'Tell us your name.'], [!/^[6-9]\d{9}$/.test(mobile), '#tdMobile', 'Enter a valid 10-digit mobile number.'], [!date, '#tdDate', 'Pick a date.']].filter(b => b[0]);
    $$('.in', form).forEach(w => w.classList.remove('is-invalid'));
    if (bad.length) { bad.forEach(b => $(b[1]).closest('.in').classList.add('is-invalid')); $('#tdErr').textContent = bad[0][2]; $(bad[0][1]).focus(); return; }
    const where = $('input[name="where"]:checked', form).value, slot = $('#tdSlot').value;
    const nice = new Date(date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    // TODO: post to the booking backend once it exists; WhatsApp confirms for now.
    console.info('Test drive', { car: c.id, name, mobile, date, slot, where });
    $('#tdDoneMsg').textContent = `${name.split(' ')[0]}, we'll have the ${c.model} ready on ${nice}, ${slot.toLowerCase()} — ${where.startsWith('Showroom') ? 'at our Telephone Square showroom' : 'at your place'}. We'll confirm on +91 ${mobile}.`;
    $('#tdDoneWa').href = waMsg(`Hi Dharvika Motors, I'd like to test drive the ${title} ${c.variant} (${short(c.price)}).\nDate: ${nice}, ${slot}\nWhere: ${where}\nName: ${name}\nMobile: +91 ${mobile}`);
    form.hidden = true; $('#tdDone').hidden = false;
  });
})();
