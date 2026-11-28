/* Shared bits for cars.html + car.html: menu, credits, card template, modals */
window.SHOP = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { CARS, CREDITS, inr, short, emi, ownerLabel, img, wish } = window.DM;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // menu
  const burger = $('#burger');
  if (burger) {
    burger.addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
    $$('#menu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));
  }

  // photo credits (CC licences need attribution)
  const creditList = $('#creditList');
  if (creditList) {
    creditList.innerHTML = CARS.map(c => {
      const k = CREDITS[c.id]; if (!k) return '';
      return `<li><a href="${k.u}" target="_blank" rel="noopener">${esc(c.year + ' ' + c.name)} photo</a> — ${esc(k.a)}, ${esc(k.l)}</li>`;
    }).join('');
  }

  const check = '<svg viewBox="0 0 12 12"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>';
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  const arrow = '<svg viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg>';
  const pin = '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';

  const card = (c, i = 0, opts = {}) => `
    <article class="pc" style="--n:${i}" data-id="${c.id}">
      <a class="pc__link" href="car.html?id=${c.id}" aria-label="${esc(`${c.year} ${c.name} ${c.variant}, ${short(c.price)}`)}"></a>
      <div class="pc__media">
        <img src="${img(c.id)}" alt="${esc(`${c.year} ${c.name} ${c.variant}`)}" loading="${i < 6 ? 'eager' : 'lazy'}" />
        <span class="pc__badge">${check} 212-point checked</span>
        ${c.tag ? `<span class="pc__tag mono">${c.tag}</span>` : ''}
        <button type="button" class="pc__wish" data-wish="${c.id}" aria-pressed="${wish.has(c.id)}" aria-label="Save ${esc(c.name)}">${heart}</button>
        ${opts.compare ? `<label class="pc__cmp"><input type="checkbox" data-cmp="${c.id}" ${opts.cmpOn ? 'checked' : ''} />Compare</label>` : ''}
      </div>
      <div class="pc__body">
        <p class="pc__brand mono">${esc(c.brand)} <i></i> ${c.year}</p>
        <h3 class="pc__name">${esc(c.model)} <span>${esc(c.variant)}</span></h3>
        <ul class="pc__specs">
          <li>${c.km.toLocaleString('en-IN')} km</li><li>${c.fuel}</li><li>${c.gear}</li><li>${ownerLabel(c.owner)}</li>
        </ul>
        <div class="pc__foot">
          <div><b class="pc__price">${short(c.price)}</b><span class="pc__emi">EMI from ${inr(Math.round(emi(c.price) / 100) * 100)}/mo</span></div>
          <span class="pc__go">View car ${arrow}</span>
        </div>
      </div>
    </article>`;

  // wishlist hearts anywhere on the page
  const wishListeners = [];
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wish]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const on = wish.toggle(b.dataset.wish);
    $$(`[data-wish="${b.dataset.wish}"]`).forEach(x => x.setAttribute('aria-pressed', on));
    wishListeners.forEach(fn => fn());
  });

  // modal helpers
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

  return { $, $$, esc, card, reduced, openModal, closeModal, onWish: fn => wishListeners.push(fn) };
})();
