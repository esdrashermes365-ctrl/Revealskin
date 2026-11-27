/* Menu mobile et recherche avec suggestions. */
(function () {
  const RS = window.RS;
  RS.ready(() => {
    const menuBtn = RS.$('[data-menu]'), menu = RS.$('#mobile-nav');
    const panel = RS.$('#search'), input = RS.$('#search-input'), list = RS.$('#suggest');
    const openBtn = RS.$('[data-search-open]');
    if (!menuBtn || !panel) return;

    function setMenu(open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menuBtn.innerHTML = open ? RS.ico.close : RS.ico.menu;
      document.body.classList.toggle('lock', open);
    }
    function setSearch(open) {
      panel.hidden = !open;
      openBtn.setAttribute('aria-expanded', String(open));
      if (open) { setMenu(false); input.focus(); } else { openBtn.focus(); }
    }
    menuBtn.addEventListener('click', () => { setSearch(false); setMenu(menu.hidden); });
    openBtn.addEventListener('click', () => setSearch(panel.hidden));
    RS.$('[data-search-close]').addEventListener('click', () => setSearch(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!panel.hidden) setSearch(false);
      if (!menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

    const q0 = new URLSearchParams(location.search).get('q');
    if (q0) input.value = q0;

    input.addEventListener('input', () => {
      const q = RS.norm(input.value);
      if (q.length < 2) { list.innerHTML = ''; return; }
      const hits = RS.PRODUCTS.filter((p) => RS.matches(p, q)).slice(0, 5);
      list.innerHTML = hits.length
        ? hits.map((p) => `<li><a href="produit.html?id=${RS.esc(p.id)}"><span>${RS.esc(p.name)}</span><span class="muted">${RS.money(RS.minPrice(p))}</span></a></li>`).join('')
        : '<li class="muted pad">Aucun produit ne correspond à cette recherche.</li>';
    });
  });

  RS.norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  RS.matches = (p, q) => {
    const cat = (RS.CATEGORIES.find((c) => c.id === p.cat) || {}).label || '';
    return RS.norm([p.name, cat, p.zone, p.short].join(' ')).indexOf(q) !== -1;
  };
})();
