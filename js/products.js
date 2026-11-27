/* Rendu des produits : cartes, accueil, boutique (recherche, filtres, tri), fiche produit. */
(function () {
  const RS = window.RS, E = (s) => RS.esc(s);

  RS.mediaHTML = (p, cls, idx, bare) => {
    const has = !bare && RS.CONFIG.images.indexOf(p.id) !== -1;
    const img = has
      ? `<img src="assets/img/products/${E(p.id)}-${(idx || 0) + 1}.webp" alt="${E(p.name)}${idx ? ', vue ' + (idx + 1) : ''}" loading="lazy" decoding="async">` : '';
    const a11y = img ? '' : ` role="img" aria-label="${E(p.name)}, photographie à venir"`;
    return `<span class="ph tone-${p.tone} ${cls || ''}"${a11y}><i class="arch"></i>${img}</span>`;
  };

  const catLabel = (id) => (RS.CATEGORIES.find((c) => c.id === id) || {}).label || '';
  const stockText = (p) => {
    const s = RS.totalStock(p);
    if (s === 0) return '<span class="stock out">Rupture de stock</span>';
    if (s <= 5) return `<span class="stock low">Plus que ${s} en stock</span>`;
    return '<span class="stock ok">En stock</span>';
  };
  const priceHTML = (p) => {
    const v = p.variants[0], multi = p.variants.length > 1;
    const old = !multi && v.old ? `<s class="was"><span class="sr">Ancien prix </span>${RS.money(v.old)}</s> ` : '';
    return `<p class="price">${multi ? '<span class="from">dès </span>' : ''}${old}<strong>${RS.money(RS.minPrice(p))}</strong></p>`;
  };

  RS.cardHTML = (p) => {
    const v = p.variants[0], out = RS.totalStock(p) === 0, multi = p.variants.length > 1;
    const promo = !multi && v.old ? `<span class="badge">−${Math.round((1 - v.price / v.old) * 100)} %</span>` : '';
    const action = out
      ? '<button class="btn btn-ghost add" type="button" disabled>Indisponible</button>'
      : multi ? `<a class="btn btn-ghost add" href="produit.html?id=${E(p.id)}">Choisir une contenance</a>`
        : `<button class="btn btn-ghost add" type="button" data-add="${E(p.id)}" data-variant="${E(v.id)}">Ajouter au panier</button>`;
    return `<article class="card-p">
      <a class="card-media" href="produit.html?id=${E(p.id)}" tabindex="-1" aria-hidden="true">${RS.mediaHTML(p)}${promo}</a>
      <button class="fav-btn" type="button" data-fav="${E(p.id)}" aria-pressed="false" aria-label="Ajouter aux favoris : ${E(p.name)}">${RS.ico.heart}</button>
      <div class="card-body">
        <p class="eyebrow small">${E(catLabel(p.cat))}</p>
        <h3><a href="produit.html?id=${E(p.id)}">${E(p.name)}</a></h3>
        <p class="muted">${E(p.short)}</p>
        ${priceHTML(p)}${stockText(p)}
        ${action}
      </div></article>`;
  };

  /* ---------- Accueil ---------- */
  function home() {
    const rail = RS.$('#popular-rail');
    if (rail) rail.innerHTML = RS.PRODUCTS.slice().sort((a, b) => b.pop - a.pop).slice(0, 6).map(RS.cardHTML).join('');
    const cats = RS.$('#category-list');
    if (cats) {
      const rows = [{ id: '', label: 'Soins du visage', href: 'boutique.html?zone=visage', n: RS.PRODUCTS.filter((p) => p.zone === 'visage').length },
        { id: '', label: 'Soins du corps', href: 'boutique.html?zone=corps', n: RS.PRODUCTS.filter((p) => p.zone === 'corps').length }]
        .concat(RS.CATEGORIES.map((c) => ({ label: c.label, href: 'boutique.html?cat=' + c.id, n: RS.PRODUCTS.filter((p) => p.cat === c.id).length })));
      cats.innerHTML = rows.map((r) => `<li><a href="${r.href}"><span class="cat-name">${E(r.label)}</span><span class="cat-n">${r.n} produit${r.n > 1 ? 's' : ''}</span></a></li>`).join('');
    }
    const cm = RS.$('#commit-list');
    if (cm) cm.innerHTML = RS.CONFIG.commitments.map((c) => `<div style="margin-bottom:22px"><h3>${E(c.title)}</h3><p class="muted">${E(c.text)}</p></div>`).join('');
    const ro = RS.$('#routines');
    if (ro) ro.innerHTML = RS.ROUTINES.map((r) => `<div class="routine"><h3>${E(r.title)}</h3><ol>${r.steps.map((id) => {
      const p = RS.byId(id); return p ? `<li><a href="produit.html?id=${E(id)}">${E(p.name)}</a><span class="muted">${E(catLabel(p.cat))}</span></li>` : '';
    }).join('')}</ol></div>`).join('');
  }

  /* ---------- Boutique ---------- */
  function shop() {
    const form = RS.$('#filters'), grid = RS.$('#shop-grid'); if (!form || !grid) return;
    const sp = new URLSearchParams(location.search);
    const st = { q: sp.get('q') || '', zone: sp.get('zone') || '', cat: sp.get('cat') || '', pub: sp.get('public') || '', min: '', max: '', stock: false, sort: 'pop' };

    form.innerHTML = `
      <div class="f-group"><label for="f-q">Recherche</label><input id="f-q" type="search" value="${E(st.q)}" placeholder="Nom ou catégorie"></div>
      <fieldset class="f-group"><legend>Catégorie</legend>
        <label class="opt"><input type="radio" name="cat" value=""${!st.cat ? ' checked' : ''}> Toutes</label>
        ${RS.CATEGORIES.map((c) => `<label class="opt"><input type="radio" name="cat" value="${c.id}"${st.cat === c.id ? ' checked' : ''}> ${E(c.label)}</label>`).join('')}</fieldset>
      <fieldset class="f-group"><legend>Zone</legend>
        ${[['', 'Toutes'], ['visage', 'Visage'], ['corps', 'Corps']].map((z) => `<label class="opt"><input type="radio" name="zone" value="${z[0]}"${st.zone === z[0] ? ' checked' : ''}> ${z[1]}</label>`).join('')}</fieldset>
      <fieldset class="f-group"><legend>Pour</legend>
        ${[['', 'Tous'], ['homme', 'Homme'], ['femme', 'Femme']].map((z) => `<label class="opt"><input type="radio" name="pub" value="${z[0]}"${st.pub === z[0] ? ' checked' : ''}> ${z[1]}</label>`).join('')}</fieldset>
      <fieldset class="f-group"><legend>Prix (${E(RS.CONFIG.currency)})</legend>
        <div class="two"><label class="sr" for="f-min">Prix minimum</label><input id="f-min" type="number" inputmode="numeric" min="0" step="500" placeholder="Min">
        <label class="sr" for="f-max">Prix maximum</label><input id="f-max" type="number" inputmode="numeric" min="0" step="500" placeholder="Max"></div></fieldset>
      <label class="opt"><input type="checkbox" id="f-stock"> En stock uniquement</label>
      <button class="btn btn-ghost" type="reset" id="f-reset">Réinitialiser</button>`;

    const sortSel = RS.$('#sort');
    const ft = RS.$('#f-toggle');
    form.dataset.collapsed = 'true';
    if (ft) ft.addEventListener('click', () => {
      const c = form.dataset.collapsed === 'true';
      form.dataset.collapsed = String(!c); ft.setAttribute('aria-expanded', String(c));
    });
    function read() {
      st.q = RS.$('#f-q').value; st.cat = form.cat.value; st.zone = form.zone.value; st.pub = form.pub.value;
      st.min = RS.$('#f-min').value; st.max = RS.$('#f-max').value; st.stock = RS.$('#f-stock').checked; st.sort = sortSel.value;
    }
    function run() {
      read();
      const q = RS.norm(st.q), min = st.min === '' ? 0 : +st.min, max = st.max === '' ? Infinity : +st.max;
      let l = RS.PRODUCTS.filter((p) =>
        (!q || RS.matches(p, q)) && (!st.cat || p.cat === st.cat) && (!st.zone || p.zone === st.zone) &&
        (!st.pub || p.public === 'mixte' || p.public === st.pub) &&
        RS.minPrice(p) >= min && RS.minPrice(p) <= max && (!st.stock || RS.totalStock(p) > 0));
      const by = { pop: (a, b) => b.pop - a.pop, asc: (a, b) => RS.minPrice(a) - RS.minPrice(b), desc: (a, b) => RS.minPrice(b) - RS.minPrice(a), new: (a, b) => b.date.localeCompare(a.date) };
      l.sort(by[st.sort] || by.pop);
      RS.$('#shop-count').textContent = l.length + ' produit' + (l.length > 1 ? 's' : '');
      grid.innerHTML = l.length ? l.map(RS.cardHTML).join('')
        : `<div class="empty wide"><p>${st.q ? 'Aucun résultat pour « ' + E(st.q) + ' ».' : 'Aucun produit ne correspond à ces filtres.'}</p><button class="btn btn-primary" type="button" id="f-clear">Réinitialiser les filtres</button></div>`;
      RS.fav.sync();
      const t = [st.zone && st.zone[0].toUpperCase() + st.zone.slice(1), st.pub && 'pour ' + st.pub, st.cat && catLabel(st.cat)].filter(Boolean).join(' ');
      RS.$('#shop-title').textContent = t || 'Tous les soins';
    }
    form.addEventListener('input', run); form.addEventListener('change', run); sortSel.addEventListener('change', run);
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('reset', () => setTimeout(() => { RS.$('#f-q').value = ''; form.cat.value = ''; form.zone.value = ''; form.pub.value = ''; run(); }, 0));
    grid.addEventListener('click', (e) => { if (e.target.id === 'f-clear') form.dispatchEvent(new Event('reset')); });
    run();
  }

  /* ---------- Fiche produit ---------- */
  function product() {
    const box = RS.$('#product'); if (!box) return;
    const p = RS.byId(new URLSearchParams(location.search).get('id'));
    if (!p) {
      document.title = 'Produit introuvable | RevealSkin';
      box.innerHTML = '<div class="container empty"><h1 class="h2">Produit introuvable</h1><p>Ce produit n’existe pas ou n’est plus au catalogue.</p><a class="btn btn-primary" href="boutique.html">Retour à la boutique</a></div>';
      return;
    }
    document.title = p.name + ' | RevealSkin';
    const md = RS.$('meta[name="description"]'); if (md) md.content = p.short + ' ' + p.desc.split('.')[0] + '.';
    const real = RS.CONFIG.images.indexOf(p.id) !== -1;
    const slides = real ? ['Photographie'] : ['Packshot', 'Texture', 'Emballage'];
    let vid = p.variants.find((v) => v.stock > 0) ? p.variants.find((v) => v.stock > 0).id : p.variants[0].id;
    const cur = () => p.variants.find((v) => v.id === vid);

    box.innerHTML = `
      <div class="container pdp">
        <nav class="crumbs" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><span aria-hidden="true">/</span><a href="boutique.html">Boutique</a><span aria-hidden="true">/</span><a href="boutique.html?cat=${E(p.cat)}">${E(catLabel(p.cat))}</a><span aria-hidden="true">/</span><span aria-current="page">${E(p.name)}</span></nav>
        <div class="pdp-grid">
          <div class="gallery" aria-roledescription="carrousel" aria-label="Photographies de ${E(p.name)}">
            <div class="g-track" id="g-track" tabindex="0">${slides.map((s, i) => `<div class="g-slide" role="group" aria-label="${s}, ${i + 1} sur ${slides.length}">${RS.mediaHTML(p, 'g-ph v' + i, i)}</div>`).join('')}</div>
            <div class="g-ctrl"${slides.length < 2 ? ' hidden' : ''}><button type="button" class="icon-btn" id="g-prev" aria-label="Photographie précédente">‹</button><span id="g-pos" aria-live="polite">1 / ${slides.length}</span><button type="button" class="icon-btn" id="g-next" aria-label="Photographie suivante">›</button></div>
          </div>
          <div class="pdp-info">
            <p class="eyebrow">${E(catLabel(p.cat))}</p>
            <h1 class="h2">${E(p.name)}</h1>
            <p class="lede small">${E(p.short)}</p>
            <p class="price big" id="pdp-price"></p>
            <p id="pdp-stock"></p>
            ${p.variants.length > 1 ? `<fieldset class="variants"><legend>Contenance</legend>${p.variants.map((v) => `<label class="chip"><input type="radio" name="variant" value="${E(v.id)}"${v.id === vid ? ' checked' : ''}${v.stock === 0 ? ' disabled' : ''}><span>${E(v.label)}</span></label>`).join('')}</fieldset>` : `<p class="muted">Contenance : ${E(p.variants[0].label)}</p>`}
            <div class="buy">
              <div class="qty" role="group" aria-label="Quantité"><button type="button" id="q-minus" aria-label="Diminuer la quantité">−</button><input id="q-val" type="number" inputmode="numeric" min="1" value="1" aria-label="Quantité"><button type="button" id="q-plus" aria-label="Augmenter la quantité">+</button></div>
              <button class="btn btn-primary grow" type="button" id="pdp-add">Ajouter au panier</button>
              <button class="fav-btn inline" type="button" data-fav="${E(p.id)}" aria-pressed="false">${RS.ico.heart}</button>
            </div>
            <div class="acc">
              <details open><summary>Description</summary><p>${E(p.desc)}</p></details>
              <details><summary>Ingrédients</summary><p>${E(p.ingredients)}</p></details>
              <details><summary>Mode d’utilisation</summary><p>${E(p.usage)}</p></details>
              <details><summary>Précautions</summary><p>${E(p.caution)}</p></details>
              <details><summary>Informations produit</summary><dl class="facts"><div><dt>Contenance</dt><dd>${E(p.variants.map((v) => v.label).join(', '))}</dd></div><div><dt>Référence</dt><dd>${E(p.id.toUpperCase())}</dd></div></dl></details>
              <details><summary>Avis clients</summary><p class="muted">Aucun avis vérifié pour le moment. Les avis seront publiés après modération, uniquement pour des achats confirmés.</p></details>
            </div>
          </div>
        </div>
        <section class="band-top" aria-labelledby="comp"><h2 id="comp" class="h3">À associer</h2><div class="rail" id="pdp-rel"></div></section>
      </div>`;

    function refresh() {
      const v = cur();
      RS.$('#pdp-price').innerHTML = (v.old ? `<s class="was"><span class="sr">Ancien prix </span>${RS.money(v.old)}</s> ` : '') + `<strong>${RS.money(v.price)}</strong>`;
      RS.$('#pdp-stock').innerHTML = v.stock === 0 ? '<span class="stock out">Rupture de stock</span>' : v.stock <= 5 ? `<span class="stock low">Plus que ${v.stock} en stock</span>` : '<span class="stock ok">En stock</span>';
      const add = RS.$('#pdp-add'); add.disabled = v.stock === 0; add.textContent = v.stock === 0 ? 'Indisponible' : 'Ajouter au panier';
      const q = RS.$('#q-val'); q.max = v.stock; if (+q.value > v.stock) q.value = Math.max(1, v.stock);
    }
    refresh();
    box.addEventListener('change', (e) => { if (e.target.name === 'variant') { vid = e.target.value; refresh(); } });
    const q = RS.$('#q-val');
    RS.$('#q-minus').addEventListener('click', () => { q.value = Math.max(1, (+q.value || 1) - 1); });
    RS.$('#q-plus').addEventListener('click', () => { q.value = Math.min(cur().stock || 1, (+q.value || 1) + 1); });
    RS.$('#pdp-add').addEventListener('click', () => RS.cart.add(p.id, vid, Math.max(1, Math.min(+q.value || 1, cur().stock))));

    const tr = RS.$('#g-track'), pos = RS.$('#g-pos');
    const go = (d) => tr.scrollBy({ left: d * tr.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    RS.$('#g-prev').addEventListener('click', () => go(-1)); RS.$('#g-next').addEventListener('click', () => go(1));
    tr.addEventListener('scroll', () => { pos.textContent = (Math.round(tr.scrollLeft / tr.clientWidth) + 1) + ' / ' + slides.length; }, { passive: true });
    tr.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });

    const rel = RS.PRODUCTS.filter((x) => x.id !== p.id && x.cat !== p.cat && (x.public === 'mixte' || x.public === p.public) && RS.totalStock(x) > 0)
      .sort((a, b) => b.pop - a.pop).slice(0, 4);
    RS.$('#pdp-rel').innerHTML = rel.map(RS.cardHTML).join('');

    const url = RS.CONFIG.siteUrl;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Product', name: p.name, description: p.desc, sku: p.id.toUpperCase(), brand: { '@type': 'Brand', name: 'RevealSkin' },
        offers: { '@type': 'AggregateOffer', priceCurrency: 'XOF', lowPrice: RS.minPrice(p), highPrice: Math.max.apply(null, p.variants.map((v) => v.price)), offerCount: p.variants.length,
          availability: RS.totalStock(p) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: url + '/produit.html?id=' + p.id } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: url + '/index.html' },
        { '@type': 'ListItem', position: 2, name: 'Boutique', item: url + '/boutique.html' },
        { '@type': 'ListItem', position: 3, name: p.name } ] }] };
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
    RS.fav.sync();
  }

  RS.ready(() => { home(); shop(); product(); RS.fav.sync(); });
})();
