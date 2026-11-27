/* Socle : utilitaires, stockage, notifications, en-tête, pied de page, formulaires simples. */
(function () {
  const RS = window.RS;
  RS.$ = (s, r) => (r || document).querySelector(s);
  RS.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  RS.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  RS.money = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' ' + RS.CONFIG.currency.replace(/^\s*/, '').replace(/^F /, 'F ');
  RS.byId = (id) => RS.PRODUCTS.find((p) => p.id === id);
  RS.minPrice = (p) => Math.min.apply(null, p.variants.map((x) => x.price));
  RS.totalStock = (p) => p.variants.reduce((a, x) => a + x.stock, 0);

  const mem = {};
  RS.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  };

  const queue = [];
  RS.ready = (fn) => queue.push(fn);

  RS.toast = (msg) => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(RS._tt); RS._tt = setTimeout(() => t.classList.remove('show'), 2600);
  };

  const ico = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  RS.ico = ico;

  const NAV = [
    ['accueil', 'Accueil', 'index.html'], ['boutique', 'Boutique', 'boutique.html'], ['visage', 'Visage', 'boutique.html?zone=visage'],
    ['corps', 'Corps', 'boutique.html?zone=corps'], ['homme', 'Homme', 'boutique.html?public=homme'], ['femme', 'Femme', 'boutique.html?public=femme'],
    ['histoire', 'Notre histoire', 'notre-histoire.html']
  ];

  function header() {
    const cur = document.body.dataset.nav || '';
    const links = NAV.map((n) => `<a href="${n[2]}"${n[0] === cur ? ' aria-current="page"' : ''}>${n[1]}</a>`).join('');
    return `
<a class="skip" href="#main">Aller au contenu</a>
<header class="site-header">
  <div class="container bar">
    <button class="icon-btn menu-btn" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mobile-nav" data-menu>${ico.menu}</button>
    <a class="logo" href="index.html" aria-label="RevealSkin, accueil"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3a11 11 0 0 1 0 22z" fill="currentColor"/></svg><span>RevealSkin</span></a>
    <nav class="main-nav" aria-label="Navigation principale">${links}</nav>
    <div class="tools">
      <button class="icon-btn" type="button" aria-label="Rechercher" aria-expanded="false" aria-controls="search" data-search-open>${ico.search}</button>
      <a class="icon-btn" href="favoris.html" aria-label="Favoris">${ico.heart}<span class="count" data-fav-count hidden>0</span></a>
      <a class="icon-btn" href="panier.html" aria-label="Panier">${ico.bag}<span class="count" data-cart-count hidden>0</span></a>
    </div>
  </div>
  <div class="search-panel" id="search" hidden>
    <div class="container">
      <form role="search" action="boutique.html" method="get" class="search-form">
        <label for="search-input" class="sr">Rechercher un produit ou une catégorie</label>
        <input id="search-input" name="q" type="search" placeholder="Rechercher un soin, une catégorie" autocomplete="off" enterkeyhint="search">
        <button class="btn btn-primary" type="submit">Rechercher</button>
        <button class="icon-btn" type="button" aria-label="Fermer la recherche" data-search-close>${ico.close}</button>
      </form>
      <ul class="suggest" id="suggest" aria-label="Suggestions"></ul>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Menu mobile" hidden>
    <div class="container">${links}</div>
  </nav>
</header>`;
  }

  function footer() {
    const soc = RS.CONFIG.socials.length
      ? `<ul class="social">${RS.CONFIG.socials.map((s) => `<li><a href="${RS.esc(s.url)}" rel="noopener" target="_blank">${RS.esc(s.label)}</a></li>`).join('')}</ul>`
      : '';
    return `
<footer class="site-footer">
  <div class="container foot-grid">
    <div class="foot-brand">
      <p class="foot-logo">RevealSkin</p>
      <p>Soins du visage et du corps pour hommes et femmes.</p>
      ${soc}
    </div>
    <nav aria-label="Navigation du pied de page"><h2>Boutique</h2><ul>
      <li><a href="boutique.html">Tous les soins</a></li><li><a href="boutique.html?zone=visage">Visage</a></li><li><a href="boutique.html?zone=corps">Corps</a></li><li><a href="notre-histoire.html">Notre histoire</a></li></ul></nav>
    <nav aria-label="Informations pratiques"><h2>Informations</h2><ul>
      <li><a href="livraison.html">Livraison</a></li><li><a href="retours.html">Retours et remboursements</a></li><li><a href="faq.html">Questions fréquentes</a></li><li><a href="contact.html">Contact</a></li></ul></nav>
    <div class="foot-news">
      <h2>Newsletter</h2>
      <form id="newsletter" novalidate>
        <label for="nl-email" class="sr">Adresse e-mail</label>
        <div class="inline-field"><input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Votre adresse e-mail" required><button class="btn btn-light" type="submit">S’inscrire</button></div>
        <p class="form-msg" role="status" aria-live="polite" id="nl-msg"></p>
      </form>
    </div>
  </div>
  <div class="container foot-legal">
    <small>© <span data-year></span> RevealSkin</small>
    <ul><li><a href="cgv.html">Conditions générales de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul>
  </div>
</footer>`;
  }

  RS.emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  RS.postJSON = async (url, body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json().catch(() => ({}));
  };

  function newsletter() {
    const f = RS.$('#newsletter'); if (!f) return;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = RS.$('#nl-msg'), em = f.email.value.trim();
      if (!RS.emailOk(em)) { msg.textContent = 'Saisissez une adresse e-mail valide.'; f.email.setAttribute('aria-invalid', 'true'); return; }
      f.email.removeAttribute('aria-invalid');
      if (!RS.CONFIG.newsletterEndpoint) { msg.textContent = 'L’inscription n’est pas encore reliée à un service d’envoi.'; return; }
      try { await RS.postJSON(RS.CONFIG.newsletterEndpoint, { email: em }); msg.textContent = 'Merci, votre inscription est enregistrée.'; f.reset(); }
      catch (err) { msg.textContent = 'L’inscription a échoué. Réessayez dans un instant.'; }
    });
  }

  function reveal() {
    const els = RS.$$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const h = RS.$('#site-header'), f = RS.$('#site-footer');
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    RS.$$('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });
    newsletter();
    queue.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    reveal();
  });
})();
