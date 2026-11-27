/* Panier persistant (localStorage), totaux, code promo branchable sur un service serveur. */
(function () {
  const RS = window.RS, KEY = 'rs_cart', PKEY = 'rs_promo';

  function find(p, vid) { return p.variants.find((x) => x.id === vid) || p.variants[0]; }

  RS.cart = {
    items() {
      return RS.store.get(KEY, []).map((i) => {
        const p = RS.byId(i.id); if (!p) return null;
        const v = find(p, i.v);
        return { id: p.id, v: v.id, q: Math.max(0, Math.min(i.q | 0, v.stock)), p, variant: v };
      }).filter((i) => i && i.q > 0);
    },
    raw() { return this.items().map((i) => ({ id: i.id, v: i.v, q: i.q })); },
    save(r) { RS.store.set(KEY, r); this.sync(); },
    add(id, vid, q) {
      const p = RS.byId(id); if (!p) return false;
      const v = find(p, vid), r = this.raw();
      if (v.stock < 1) { RS.toast('Ce produit est en rupture de stock.'); return false; }
      const it = r.find((x) => x.id === id && x.v === v.id);
      const next = (it ? it.q : 0) + (q || 1);
      if (next > v.stock) { RS.toast('Stock disponible : ' + v.stock + '.'); if (it) it.q = v.stock; else r.push({ id, v: v.id, q: v.stock }); this.save(r); return false; }
      if (it) it.q = next; else r.push({ id, v: v.id, q: next });
      this.save(r); RS.toast('Ajouté au panier'); return true;
    },
    set(id, vid, q) {
      const r = this.raw(), it = r.find((x) => x.id === id && x.v === vid); if (!it) return;
      it.q = q; this.save(r.filter((x) => x.q > 0));
    },
    clear() { RS.store.set(KEY, []); RS.store.set(PKEY, null); this.sync(); },
    count() { return this.items().reduce((a, i) => a + i.q, 0); },
    subtotal() { return this.items().reduce((a, i) => a + i.q * i.variant.price, 0); },
    promo() { return RS.store.get(PKEY, null); },
    discount() {
      const pr = this.promo(), s = this.subtotal(); if (!pr) return 0;
      return Math.min(s, pr.type === 'percent' ? Math.round(s * pr.value / 100) : pr.value);
    },
    shipping(modeId) {
      const sub = this.subtotal() - this.discount(); if (!this.count()) return 0;
      const m = RS.CONFIG.deliveryModes.find((x) => x.id === modeId) || RS.CONFIG.deliveryModes[0];
      if (m.price !== 'flat') return m.price;
      return sub >= RS.CONFIG.shipping.freeFrom ? 0 : RS.CONFIG.shipping.flat;
    },
    total(modeId) { return this.subtotal() - this.discount() + this.shipping(modeId); },
    async applyPromo(code) {
      code = String(code || '').trim().slice(0, 40);
      if (!code) return { ok: false, message: 'Saisissez un code.' };
      if (!RS.CONFIG.promoEndpoint) return { ok: false, message: 'Ce code promotionnel n’est pas reconnu.' };
      try {
        const r = await RS.postJSON(RS.CONFIG.promoEndpoint, { code, subtotal: this.subtotal() });
        if (!r.ok) return { ok: false, message: r.message || 'Ce code n’est pas valide.' };
        RS.store.set(PKEY, { code, type: r.type, value: r.value }); this.sync();
        return { ok: true, message: 'Code appliqué.' };
      } catch (e) { return { ok: false, message: 'Impossible de vérifier le code pour le moment.' }; }
    },
    sync() {
      const n = this.count();
      RS.$$('[data-cart-count]').forEach((e) => { e.textContent = n; e.hidden = n === 0; });
    }
  };

  RS.summaryHTML = (modeId) => {
    const c = RS.cart, d = c.discount(), sh = c.shipping(modeId);
    return `<h2>Récapitulatif</h2><dl class="totals">
      <div><dt>Sous-total</dt><dd>${RS.money(c.subtotal())}</dd></div>
      ${d ? `<div><dt>Réduction</dt><dd>− ${RS.money(d)}</dd></div>` : ''}
      <div><dt>Livraison</dt><dd>${sh === 0 ? 'Offerte' : RS.money(sh)}</dd></div>
      <div class="grand"><dt>Total</dt><dd>${RS.money(c.total(modeId))}</dd></div></dl>`;
  };

  function renderPage() {
    const box = RS.$('#cart-box'); if (!box) return;
    const items = RS.cart.items();
    if (!items.length) {
      box.innerHTML = '<div class="empty"><p>Votre panier est vide.</p><a class="btn btn-primary" href="boutique.html">Explorer la boutique</a></div>';
      return;
    }
    const lines = items.map((i) => `
      <li class="line">
        <a class="thumb" href="produit.html?id=${RS.esc(i.id)}">${RS.mediaHTML(i.p, 'thumb-ph')}</a>
        <div class="line-main">
          <a class="line-name" href="produit.html?id=${RS.esc(i.id)}">${RS.esc(i.p.name)}</a>
          <p class="muted">${RS.esc(i.variant.label)} · ${RS.money(i.variant.price)}</p>
          <div class="qty" role="group" aria-label="Quantité de ${RS.esc(i.p.name)}">
            <button type="button" aria-label="Diminuer la quantité" data-q="-1" data-id="${RS.esc(i.id)}" data-v="${RS.esc(i.v)}">−</button>
            <output>${i.q}</output>
            <button type="button" aria-label="Augmenter la quantité" data-q="1" data-id="${RS.esc(i.id)}" data-v="${RS.esc(i.v)}"${i.q >= i.variant.stock ? ' disabled' : ''}>+</button>
          </div>
        </div>
        <div class="line-side"><strong>${RS.money(i.q * i.variant.price)}</strong>
          <button type="button" class="link-btn" data-rm data-id="${RS.esc(i.id)}" data-v="${RS.esc(i.v)}">Supprimer</button></div>
      </li>`).join('');
    const pr = RS.cart.promo();
    box.innerHTML = `
      <div class="cart-grid">
        <ul class="lines">${lines}</ul>
        <aside class="summary">
          ${RS.summaryHTML()}
          <form id="promo" class="promo" novalidate>
            <label for="promo-code">Code promotionnel</label>
            <div class="inline-field"><input id="promo-code" name="code" type="text" autocomplete="off" autocapitalize="characters" value="${pr ? RS.esc(pr.code) : ''}"><button class="btn btn-ghost" type="submit">Appliquer</button></div>
            <p class="form-msg" id="promo-msg" role="status" aria-live="polite"></p>
          </form>
          <a class="btn btn-primary block" href="commande.html">Passer la commande</a>
          <p class="muted small">Les frais de livraison définitifs sont calculés à l’étape suivante.</p>
        </aside>
      </div>`;
  }

  RS.ready(() => {
    RS.cart.sync();
    renderPage();
    document.addEventListener('click', (e) => {
      const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]'), add = e.target.closest('[data-add]');
      if (add) { RS.cart.add(add.dataset.add, add.dataset.variant, 1); return; }
      if (q) {
        const it = RS.cart.items().find((x) => x.id === q.dataset.id && x.v === q.dataset.v);
        if (it) RS.cart.set(it.id, it.v, it.q + (+q.dataset.q)); renderPage();
      }
      if (rm) { RS.cart.set(rm.dataset.id, rm.dataset.v, 0); renderPage(); }
    });
    document.addEventListener('submit', async (e) => {
      if (e.target.id !== 'promo') return;
      e.preventDefault();
      const r = await RS.cart.applyPromo(e.target.code.value);
      renderPage(); const m = RS.$('#promo-msg'); if (m) m.textContent = r.message;
    });
    window.addEventListener('storage', () => { RS.cart.sync(); renderPage(); });
  });
})();
