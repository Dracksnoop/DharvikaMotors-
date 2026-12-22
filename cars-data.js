/* Dharvika Motors — shared inventory data + helpers for every page.
   The stock list itself comes from inventory.php, which serves whatever is saved in the
   admin panel (dm-panel/). Nothing about individual cars is hard-coded here. */
window.DM = (() => {
  // Live listings, managed in the admin panel and served by inventory.php
  const RAW = Array.isArray(window.DM_INVENTORY) ? window.DM_INVENTORY : [];
  const num = (v, d = 0) => (v !== '' && v !== null && v !== undefined && Number.isFinite(+v) ? +v : d);
  const PLACEHOLDER = 'assets/placeholder-car.svg';
  const CARS = RAW.filter(c => c && c.id && c.brand && c.model && (c.status || 'live') === 'live').map((c, i) => {
    const car = { ...c };
    car.year = num(c.year, new Date().getFullYear());
    car.price = num(c.price); car.km = num(c.km); car.owner = num(c.owner, 1); car.seats = num(c.seats, 5);
    if (num(c.was) > car.price) car.was = num(c.was); else delete car.was;
    ['engine', 'power', 'mileage'].forEach(k => { car[k] = num(c[k], null); });
    car.variant = c.variant || ''; car.color = c.color || ''; car.tag = c.tag || '';
    car.features = Array.isArray(c.features) ? c.features.filter(Boolean) : [];
    car.notes = Array.isArray(c.notes) ? c.notes.filter(Boolean) : [];
    car.photos = (Array.isArray(c.photos) ? c.photos : []).filter(Boolean);
    if (!car.photos.length) car.photos = [PLACEHOLDER];
    car.name = `${car.brand} ${car.model}`;
    car.premium = car.price >= 1800000;
    car.reg = c.reg || 'MP-09';
    car.regYear = num(c.regYear, car.year);
    car.insurance = c.insurance || ''; car.insuranceTill = c.insuranceTill || '';
    car.listed = i; // display order = the order in the admin panel
    return car;
  });
  const byId = new Map(CARS.map(c => [c.id, c]));

  // Credits for library photos still in use (the dealer's own uploads need none)
  const CREDITS = {};
  CARS.forEach(c => { if (c.credit && c.photos.some(p => p.startsWith('assets/cars/'))) CREDITS[c.id] = c.credit; });

  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const short = p => p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Cr` : `₹${+(p / 1e5).toFixed(2)} L`;
  // Same defaults as the EMI calculators (20% down, 10.5%, 5 years), so "EMI from" on a card
  // is exactly what the calculator shows when it opens.
  const emi = (p, down = 0.2, rate = 0.105, months = 60) => {
    const P = p * (1 - down), r = rate / 12;
    return P * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  };
  // "₹5.95 Lakh" — how Indian buyers read car prices
  const lakh = p => p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Crore` : `₹${+(p / 1e5).toFixed(2)} Lakh`;
  const mileageUnit = c => (c.fuel === 'CNG' ? 'km/kg' : 'km/l');

  /* Search box: pull a budget out of plain English ("under 5 lakh", "4-6 lakh",
     "above 8L", "below 450000") and drop filler words, so the rest can be
     matched against the cars. */
  const STOP = new Set(['used', 'car', 'cars', 'second', 'hand', 'secondhand', 'in', 'indore', 'for', 'with', 'a', 'the', 'rs', 'inr', 'price', 'budget', 'buy', 'best', 'cheap', 'good', 'family', 'me', 'show', 'all']);
  function parseQuery(raw) {
    let q = ` ${String(raw || '').toLowerCase().replace(/₹|rs\.?(?=\s*\d)/g, ' ').replace(/,(?=\d{2})/g, '')} `;
    let min = 0, max = Infinity;
    const amt = (n, u) => { n = +n; if (/^(l|lac|lacs|lakh|lakhs)$/.test(u)) return n * 1e5; if (/^(k|thousand)$/.test(u)) return n * 1e3; if (/^(cr|crore)$/.test(u)) return n * 1e7; return n >= 10000 ? n : n * 1e5; };
    const U = '(l|lac|lacs|lakh|lakhs|k|thousand|cr|crore)?';
    const N = '(\\d+(?:\\.\\d+)?)';
    const take = (re, fn) => { q = q.replace(re, (...m) => (fn(...m) === false ? m[0] : ' ')); };
    // ranges: "4-6 lakh", "4 to 6 lakh", "between 4 and 6 lakh"
    take(new RegExp(`(?:between\\s+)?${N}\\s*${U}\\s*(?:-|–|to|and)\\s*${N}\\s*${U}(?=\\s)`), (m, a, ua, b, ub) => { if (!ua && !ub) return false; const u = ub || ua; min = amt(a, ua || u); max = amt(b, u); });
    // ceilings and floors
    take(new RegExp(`(?:under|below|upto|up to|within|less than|max|maximum|<)\\s*${N}\\s*${U}(?=\\s)`), (m, a, u) => { max = amt(a, u || ''); });
    take(new RegExp(`(?:above|over|more than|from|min|minimum|starting|>)\\s*${N}\\s*${U}(?=\\s)`), (m, a, u) => { min = amt(a, u || ''); });
    // a bare amount with a unit, e.g. "5 lakh" or "5l" -> treat as a ceiling
    if (max === Infinity && min === 0) take(new RegExp(`\\s${N}\\s*(l|lac|lacs|lakh|lakhs)(?=\\s)`), (m, a, u) => { max = amt(a, u); });
    const text = q.split(/\s+/).filter(w => w && !STOP.has(w)).join(' ');
    return { text, min, max, budget: min > 0 || max < Infinity };
  }
  const ownerLabel = n => ['', '1st owner', '2nd owner', '3rd owner'][n] || n + 'th owner';
  const img = id => (byId.get(id) || { photos: [PLACEHOLDER] }).photos[0];
  const photos = id => (byId.get(id) || { photos: [] }).photos;

  // Wishlist (per-viewer convenience only)
  const WKEY = 'dm-wishlist-v1';
  const wish = {
    all() { try { return JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch (e) { return []; } },
    has(id) { return this.all().includes(id); },
    toggle(id) {
      const s = new Set(this.all()); s.has(id) ? s.delete(id) : s.add(id);
      try { localStorage.setItem(WKEY, JSON.stringify([...s])); } catch (e) { /* storage unavailable */ }
      return s.has(id);
    },
  };

  return { CARS, CREDITS, inr, short, lakh, emi, mileageUnit, parseQuery, ownerLabel, img, photos, wish, WA: '918821843333', PHONE: '+91 88218 43333' };
})();
