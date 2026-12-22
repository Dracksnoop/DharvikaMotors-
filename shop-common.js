/* Dharvika Motors — shared on every page: header (search, shortlist, menu),
   product card template, modals, accordion, newsletter, photo credits. */
window.SHOP = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { CARS, CREDITS, inr, lakh, emi, ownerLabel, img, wish, parseQuery } = window.DM;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shortBrand = b => (b === 'Maruti Suzuki' ? 'Maruti' : b);
  const carTitle = c => `${c.year} ${shortBrand(c.brand)} ${c.model}`;
  const emiFrom = c => Math.round(emi(c.price) / 100) * 100;

  /* ---------- Header: shadow once scrolled ---------- */
  const hdr = $('#hdr');
  if (hdr) {
    const raise = () => hdr.classList.toggle('is-raised', scrollY > 8);
    addEventListener('scroll', raise, { passive: true }); raise();
  }

  /* ---------- Menu drawer ---------- */
  const burger = $('#burger');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open);
    if (open) { const x = $('.menu__x'); x && x.focus(); } else if (burger && document.activeElement && document.activeElement.closest('#menu')) burger.focus();
  };
  if (burger) burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('[data-menu-close], #menu .menu__body a').forEach(el => el.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Shortlist badge ---------- */
  const wishN = $('#wishN');
  const paintWish = () => {
    if (!wishN) return;
    const n = wish.all().filter(id => CARS.some(c => c.id === id)).length;
    wishN.textContent = n; wishN.hidden = !n;
  };
  paintWish();

  /* ---------- Header search with suggestions ---------- */
  const form = $('#hsearch'), input = $('#hq'), sug = $('#hsug');
  const ICO = {
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    rupee: '<path d="M7 5h10M7 9h10M13 19 7 13h2.5a4 4 0 0 0 0-8"/>',
  };
  const icoBox = k => `<span class="hsug__ico"><svg viewBox="0 0 24 24">${ICO[k]}</svg></span>`;
  const count = fn => CARS.filter(fn).length;
  const MODELS = [...new Map(CARS.map(c => [`${c.brand}|${c.model}`, c])).values()].map(c => ({
    label: `${c.brand} ${c.model}`, key: `${c.brand} ${c.model}`.toLowerCase(), n: count(x => x.brand === c.brand && x.model === c.model),
    img: img(c.id), href: `cars.html?brand=${encodeURIComponent(c.brand)}&q=${encodeURIComponent(c.model)}`,
  }));
  const BRANDS = [...new Set(CARS.map(c => c.brand))].map(b => ({ label: `All ${b} cars`, key: b.toLowerCase(), n: count(c => c.brand === b), href: `cars.html?brand=${encodeURIComponent(b)}` }));
  const INTENTS = [
    { label: 'CNG cars', kw: 'cng gas mileage', href: 'cars.html?fuel=CNG', n: count(c => c.fuel === 'CNG') },
    { label: 'Automatic cars', kw: 'automatic amt cvt auto gearless', href: 'cars.html?gear=Automatic', n: count(c => c.gear === 'Automatic') },
    { label: '7-seater family cars', kw: '7 seater seven family muv', href: 'cars.html?seats=7', n: count(c => c.seats === 7) },
    { label: 'Diesel cars', kw: 'diesel', href: 'cars.html?fuel=Diesel', n: count(c => c.fuel === 'Diesel') },
    { label: 'SUVs', kw: 'suv compact', href: 'cars.html?body=SUV', n: count(c => c.body === 'SUV') },
    { label: 'Hatchbacks', kw: 'hatchback small city', href: 'cars.html?body=Hatchback', n: count(c => c.body === 'Hatchback') },
    { label: 'Sedans', kw: 'sedan', href: 'cars.html?body=Sedan', n: count(c => c.body === 'Sedan') },
    { label: 'First-owner cars', kw: 'first 1st single owner', href: 'cars.html?owner=1', n: count(c => c.owner === 1) },
  ];
  const POPULAR = ['Maruti Suzuki Swift', 'Maruti Suzuki Wagon R', 'Hyundai Creta', 'Tata Nexon', 'Tata Punch'];
  let items = [], sel = -1;

  const hi = (label, q) => {
    const i = label.toLowerCase().indexOf(q);
    return i < 0 || !q ? esc(label) : `${esc(label.slice(0, i))}<mark>${esc(label.slice(i, i + q.length))}</mark>${esc(label.slice(i + q.length))}`;
  };
  function suggestions(raw) {
    const q = raw.trim().toLowerCase(), qs = q.replace(/\s+/g, '');
    const out = [];
    if (!q) {
      out.push({ h: 'Popular right now' });
      POPULAR.map(l => MODELS.find(m => m.label === l)).filter(Boolean).forEach(m => out.push(m));
      out.push({ ...INTENTS[0] }, { label: 'Cars under ₹5 Lakh', href: 'cars.html?max=500000', n: count(c => c.price <= 500000), ico: 'rupee' });
      return out;
    }
    const pq = parseQuery(q);
    if (pq.budget) {
      const L = n => `₹${+(n / 1e5).toFixed(2)} Lakh`;
      const label = pq.max === Infinity ? `Cars above ${L(pq.min)}` : pq.min ? `Cars from ${L(pq.min)} to ${L(pq.max)}` : `Cars under ${L(pq.max)}`;
      out.push({ label, href: `cars.html?${[pq.min ? `min=${pq.min}` : '', pq.max < Infinity ? `max=${pq.max}` : ''].filter(Boolean).join('&')}`, n: count(c => c.price >= pq.min && c.price <= pq.max), ico: 'rupee' });
    }
    const models = MODELS.filter(m => m.key.includes(q) || m.key.replace(/\s+/g, '').includes(qs) || q.split(/\s+/).every(w => m.key.includes(w))).slice(0, 6);
    if (models.length) { out.push({ h: 'Models' }); out.push(...models); }
    const brands = BRANDS.filter(b => b.key.startsWith(q) || b.key.split(' ').some(w => w.startsWith(q))).slice(0, 2);
    const intents = INTENTS.filter(t => t.n && (t.label.toLowerCase().includes(q) || t.kw.split(' ').some(k => k.startsWith(q) || q.split(/\s+/).includes(k)))).slice(0, 3);
    if (brands.length || intents.length) { out.push({ h: 'Categories' }); out.push(...brands.map(b => ({ ...b, ico: 'tag' })), ...intents.map(t => ({ ...t, ico: 'tag' }))); }
    out.push({ label: `Search “${raw.trim()}” in all cars`, href: `cars.html?q=${encodeURIComponent(raw.trim())}`, ico: 'search', all: true });
    return out;
  }
  function renderSug() {
    if (!sug) return;
    const q = input.value;
    const list = suggestions(q);
    items = list.filter(x => !x.h); sel = -1;
    let k = 0;
    sug.innerHTML = list.map(x => {
      if (x.h) return `<p class="hsug__h">${esc(x.h)}</p>`;
      const id = `hs-${k++}`;
      const lead = x.img ? `<img src="${x.img}" alt="" loading="lazy" />` : icoBox(x.ico || 'tag');
      return `<a href="${x.href}" id="${id}" role="option" aria-selected="false">${lead}<span>${x.all ? esc(x.label) : hi(x.label, q.trim().toLowerCase())}</span>${x.n != null ? `<small>${x.n} car${x.n === 1 ? '' : 's'}</small>` : ''}</a>`;
    }).join('');
    sug.hidden = false; input.setAttribute('aria-expanded', 'true');
  }
  const closeSug = () => { if (!sug) return; sug.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); sel = -1; };
  const move = d => {
    const links = $$('a', sug); if (!links.length) return;
    sel = (sel + d + links.length) % links.length;
    links.forEach((a, i) => a.setAttribute('aria-selected', i === sel));
    input.setAttribute('aria-activedescendant', links[sel].id);
    links[sel].scrollIntoView({ block: 'nearest' });
  };
  if (form && input) {
    input.addEventListener('focus', renderSug);
    input.addEventListener('input', renderSug);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (sug.hidden) renderSug(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Escape') { closeSug(); }
      else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); location.href = $$('a', sug)[sel].getAttribute('href'); }
    });
    document.addEventListener('click', e => { if (!form.contains(e.target)) closeSug(); });
    form.addEventListener('submit', e => { if (!input.value.trim() && !form.dataset.live) { e.preventDefault(); location.href = 'cars.html'; } });
    // "/" focuses search from anywhere
    addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); } });
  }

  /* ---------- Photo credits (CC licences need attribution) ---------- */
  const creditList = $('#creditList');
  if (creditList) {
    creditList.innerHTML = CARS.map(c => {
      const k = CREDITS[c.id]; if (!k) return '';
      return `<li><a href="${k.u}" target="_blank" rel="noopener">${esc(c.year + ' ' + c.name)} photo</a> — ${esc(k.a)}, ${esc(k.l)}</li>`;
    }).join('') + [
      ['Sell page studio image (Tata Nexon)', 'Keithkberger', 'public domain, edited', 'https://commons.wikimedia.org/wiki/File:Tata_Nexon_Blue_Dual_Tone.jpg'],
      ['Offer banner (Hyundai Creta)', 'RL GNZLZ', 'CC BY-SA 2.0, edited', 'https://commons.wikimedia.org/wiki/File:Hyundai_Creta_1.6_GLS_2016.jpg'],
      ['Offer banner (Maruti Suzuki Swift)', 'Ethan Llamas', 'CC BY-SA 4.0, edited', 'https://commons.wikimedia.org/wiki/File:2019_Suzuki_Swift_1.2_GL_in_Metallic_Speedy_Blue,_front_left.jpg'],
      ['Offer banner (Maruti Suzuki Ertiga)', 'Andra Febrian', 'CC BY-SA 4.0, edited', 'https://commons.wikimedia.org/wiki/File:2019_Suzuki_Ertiga_GX_(Indonesia)_front_view.jpg'],
    ].map(([t, a, l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a> — ${a}, ${l}</li>`).join('');
  }

  /* ---------- Product card ---------- */
  const check = '<svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.2 2.2 4.8-5"/></svg>';
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  const pin = '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';

  const kmShort = km => km < 1000 ? `${km} km` : `${(km / 1000).toFixed(1).replace(/\.0$/, '')}k km`;
  const card = (c, i = 0, opts = {}) => `
    <article class="pc" data-id="${c.id}">
      <a class="pc__link" href="car.html?id=${c.id}" aria-label="${esc(`${c.year} ${c.name} ${c.variant}, ${lakh(c.price)}`)}"></a>
      <div class="pc__media">
        <img src="${img(c.id)}" alt="${esc(`${c.year} ${c.name} ${c.variant}`)}" width="960" height="600" loading="${i < 4 ? 'eager' : 'lazy'}" />
        ${c.tag ? `<span class="pc__tag" data-t="${esc(c.tag)}">${esc(c.tag)}</span>` : ''}
        <button type="button" class="pc__wish" data-wish="${c.id}" aria-pressed="${wish.has(c.id)}" aria-label="Shortlist ${esc(c.name)}">${heart}</button>
        <span class="pc__badge">${check}Dharvika Assured</span>
      </div>
      <div class="pc__body">
        <h3 class="pc__name">${esc(carTitle(c))}</h3>
        <p class="pc__var">${esc(c.variant)}${c.variant ? ' · ' : ''}${ownerLabel(c.owner)}</p>
        <ul class="pc__specs">
          <li>${kmShort(c.km)}</li><li>${esc(c.fuel)}</li><li>${c.gear === 'Automatic' ? '<span class="pc__al">Automatic</span><span class="pc__as" aria-hidden="true">Auto</span>' : 'Manual'}</li>
        </ul>
        <div class="pc__price"><b>${lakh(c.price)}</b>${c.was ? `<s>${lakh(c.was)}</s><em>Save ${inr(c.was - c.price)}</em>` : ''}</div>
        <p class="pc__emi">EMI from <b>${inr(emiFrom(c))}</b>/month</p>
      </div>
      <div class="pc__foot">
        <span class="pc__loc">${pin}<span class="pc__locx">Telephone Square, </span>Indore</span>
        ${opts.compare ? `<label class="pc__cmp"><input type="checkbox" data-cmp="${c.id}" ${opts.cmpOn ? 'checked' : ''} />Compare</label>` : `<span>${c.reg}</span>`}
      </div>
    </article>`;

  // shortlist hearts anywhere on the page
  const wishListeners = [];
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wish]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const on = wish.toggle(b.dataset.wish);
    $$(`[data-wish="${b.dataset.wish}"]`).forEach(x => x.setAttribute('aria-pressed', on));
    paintWish();
    toast(on ? 'Added to your shortlist' : 'Removed from your shortlist', on ? 'View shortlist' : '', () => { location.href = 'cars.html?saved=1'; });
    wishListeners.forEach(fn => fn());
  });

  /* ---------- Toast ---------- */
  let toastEl = null, toastT;
  function toast(text, action, onAction) {
    if (toastEl) toastEl.remove();
    const t = toastEl = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('is-on'));
    if (action) t.querySelector('button').addEventListener('click', () => { onAction(); t.classList.remove('is-on'); });
    clearTimeout(toastT);
    toastT = setTimeout(() => { t.classList.remove('is-on'); setTimeout(() => t.remove(), 500); }, 3500);
  }

  /* ---------- Modals ---------- */
  let lastFocus = null;
  const openModal = m => {
    lastFocus = document.activeElement; m.hidden = false; document.body.style.overflow = 'hidden';
    const f = m.querySelector('input, select, button:not([data-close]), a'); (f || m.querySelector('[data-close]')).focus();
  };
  const closeModal = m => { m.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  document.addEventListener('click', e => {
    const m = e.target.closest('.modal');
    if (m && (e.target === m || e.target.closest('[data-close]'))) closeModal(m);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal:not([hidden])').forEach(closeModal); });

  /* ---------- Segmented controls: slide the indicator ---------- */
  const moveInd = group => {
    if (!group) return;
    const ind = group.querySelector('.seg__ind'), b = group.querySelector('.is-active');
    if (!ind || !b) return;
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  const refreshInds = () => $$('.seg').forEach(moveInd);
  addEventListener('resize', refreshInds);
  if (document.fonts) document.fonts.ready.then(refreshInds);
  requestAnimationFrame(refreshInds);

  /* ---------- Range fill ---------- */
  const fillRange = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');

  /* ---------- Accordion: one open at a time, animated ---------- */
  const accEase = 'cubic-bezier(.22, 1, .36, 1)';
  const accClose = d => {
    const body = $('.acc__body', d);
    if (reduced) { d.open = false; return; }
    const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: accEase });
    a.onfinish = () => { d.open = false; };
  };
  const accOpen = d => {
    d.open = true;
    const body = $('.acc__body', d);
    if (!reduced) body.animate([{ height: '0px', opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 360, easing: accEase });
  };
  $$('.acc').forEach(acc => $$('.acc__item', acc).forEach(d => {
    $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      if (d.open) accClose(d);
      else { $$('.acc__item[open]', acc).forEach(accClose); accOpen(d); }
    });
  }));

  /* ---------- WhatsApp button on phones: never sit on top of forms, fields or the footer ---------- */
  const waBtn = $('.wa');
  if (waBtn) {
    const phone = matchMedia('(max-width: 720px)');
    const AVOID = 'form:not(.hsearch), .ftr, .td, .wz, .done, .fp, .tray.is-on, .cmp, .tdm';
    let lastY = scrollY, idle = 0, down = false, raf = 0;
    const covered = () => {
      const top = innerHeight - 96;
      return $$(AVOID).some(el => { const r = el.getBoundingClientRect(); return r.height && r.top < innerHeight - 8 && r.bottom > top; });
    };
    const paint = () => {
      raf = 0;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      document.body.classList.toggle('wa-off', phone.matches && (down || typing || covered()));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('scroll', () => {
      const y = scrollY;
      if (Math.abs(y - lastY) > 6) { down = y > lastY && y > 120; lastY = y; }
      clearTimeout(idle); idle = setTimeout(() => { down = false; queue(); }, 900);
      queue();
    }, { passive: true });
    ['focusin', 'focusout', 'resize'].forEach(ev => addEventListener(ev, () => setTimeout(queue, 50)));
    queue();
  }

  /* ---------- Leads: every form posts to lead.php ---------- */
  const loadedAt = Date.now();
  // Hidden field people never see; bots fill it in and get quietly ignored.
  $$('form[data-lead]').forEach(f => f.insertAdjacentHTML('beforeend', '<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />'));
  async function sendLead(type, data, form) {
    const hp = form && form.elements.website ? form.elements.website.value : '';
    let res, body = {};
    try {
      res = await fetch('lead.php', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ...data, page: location.pathname + location.search, t: Date.now() - loadedAt, website: hp }),
      });
      body = await res.json().catch(() => ({}));
    } catch (e) { throw new Error('offline'); }
    if (!res.ok || !body.ok) throw new Error(body.error || 'failed');
    return body;
  }
  const leadFail = `We couldn't send that just now. Please try again, or WhatsApp us on ${window.DM.PHONE}.`;
  const busy = (btn, on) => { if (!btn) return; btn.classList.toggle('is-loading', on); btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false'); };

  /* ---------- Newsletter ---------- */
  const news = $('#news');
  if (news) news.addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('input[type="email"]', news), note = $('#newsOk'), btn = $('button', news);
    note.classList.toggle('is-err', false);
    if (!email.value.trim() || !email.checkValidity()) { note.textContent = 'Please enter a valid email address.'; note.classList.toggle('is-err', true); note.hidden = false; email.focus(); return; }
    busy(btn, true);
    try {
      await sendLead('newsletter', { email: email.value.trim() }, news);
      note.textContent = "You're on the list. We'll only write when it's worth it.";
      news.reset();
    } catch (err) { note.textContent = leadFail; note.classList.toggle('is-err', true); }
    busy(btn, false); note.hidden = false;
  });

  return { sendLead, leadFail, busy, closeSearch: closeSug, $, $$, esc, card, carTitle, shortBrand, emiFrom, reduced, openModal, closeModal, toast, moveInd, refreshInds, fillRange, onWish: fn => wishListeners.push(fn) };
})();
