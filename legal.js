/* Legal pages: menu, contents scrollspy, print */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const burger = $('#burger');
  burger.addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));

  const toc = $('#toc'), links = $$('#toc ol a'), now = $('#tocNow');
  const sections = links.map(a => $(a.getAttribute('href')));
  const spy = () => {
    let i = 0;
    sections.forEach((s, k) => { if (s && s.getBoundingClientRect().top < 140) i = k; });
    links.forEach((a, k) => a.classList.toggle('is-on', k === i));
    if (now) now.textContent = links[i].textContent;
  };
  addEventListener('scroll', spy, { passive: true }); spy();
  // on small screens the contents list is a dropdown: close it after a pick
  links.forEach(a => a.addEventListener('click', () => { if (matchMedia('(max-width: 980px)').matches) toc.open = false; }));
  if (matchMedia('(min-width: 981px)').matches) toc.open = true;

  const pr = $('#printBtn'); if (pr) pr.addEventListener('click', () => print());
})();
