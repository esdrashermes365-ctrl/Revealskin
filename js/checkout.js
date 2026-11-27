/* Tunnel de commande : récapitulatif, coordonnées, livraison, paiement, confirmation.
   Version sans backend : la commande est enregistrée dans le navigateur, sans paiement. */
(function () {
  const RS = window.RS, E = (s) => RS.esc(s);

  RS.ready(() => {
    const form = RS.$('#checkout-form'); if (form) checkout(form);
    const conf = RS.$('#confirmation'); if (conf) confirmation(conf);
  });

  function checkout(form) {
    const wrap = RS.$('#checkout-wrap');
    if (!RS.cart.count()) { wrap.innerHTML = '<div class="container empty"><p>Votre panier est vide.</p><a class="btn btn-primary" href="boutique.html">Explorer la boutique</a></div>'; return; }
    let step = 1, mode = RS.CONFIG.deliveryModes[0].id;
    const steps = RS.$$('[data-step]', form), marks = RS.$$('.stepper li');

    RS.$('#co-items').innerHTML = '<ul class="lines compact">' + RS.cart.items().map((i) => `<li class="line"><div class="thumb">${RS.mediaHTML(i.p, 'thumb-ph')}</div><div class="line-main"><strong>${E(i.p.name)}</strong><p class="muted">${E(i.variant.label)} · quantité ${i.q}</p></div><div class="line-side"><strong>${RS.money(i.q * i.variant.price)}</strong></div></li>`).join('') + '</ul><p><a href="panier.html" class="link-btn">Modifier le panier</a></p>';

    RS.$('#co-modes').innerHTML = RS.CONFIG.deliveryModes.map((m, i) => {
      const price = m.price === 'flat' ? (RS.cart.shipping(m.id) === 0 ? 'Offerte' : RS.money(RS.cart.shipping(m.id))) : (m.price === 0 ? 'Gratuit' : RS.money(m.price));
      return `<label class="mode"><input type="radio" name="mode" value="${E(m.id)}"${i === 0 ? ' checked' : ''}><span><strong>${E(m.label)}</strong><span class="muted">${E(m.note)}</span></span><span class="mode-price">${price}</span></label>`;
    }).join('');

    const summary = () => { RS.$('#co-summary').innerHTML = RS.summaryHTML(mode); };
    summary();

    function show(n) {
      step = n;
      steps.forEach((s) => { s.hidden = +s.dataset.step !== n; });
      marks.forEach((m, i) => { m.classList.toggle('done', i + 1 < n); if (i + 1 === n) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
      const h = RS.$('[data-step="' + n + '"] h2', form); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); }
    }

    const rules = {
      prenom: (v) => v.trim().length >= 2 || 'Indiquez votre prénom.',
      nom: (v) => v.trim().length >= 2 || 'Indiquez votre nom.',
      email: (v) => RS.emailOk(v.trim()) || 'Saisissez une adresse e-mail valide.',
      tel: (v) => /^[+()\d\s.-]{8,20}$/.test(v.trim()) || 'Saisissez un numéro de téléphone valide.',
      adresse: (v) => v.trim().length >= 5 || 'Indiquez votre adresse de livraison.',
      ville: (v) => v.trim().length >= 2 || 'Indiquez votre ville.',
      pays: (v) => v.trim().length >= 2 || 'Indiquez votre pays.'
    };
    function validate(n) {
      if (n !== 2) return true;
      let first = null;
      Object.keys(rules).forEach((k) => {
        const el = form.elements[k], r = rules[k](el.value), err = RS.$('#err-' + k);
        if (r === true) { el.removeAttribute('aria-invalid'); err.textContent = ''; }
        else { el.setAttribute('aria-invalid', 'true'); err.textContent = r; if (!first) first = el; }
      });
      if (first) first.focus();
      return !first;
    }

    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-next]')) { if (validate(step)) show(step + 1); }
      if (e.target.closest('[data-prev]')) show(step - 1);
    });
    form.addEventListener('change', (e) => { if (e.target.name === 'mode') { mode = e.target.value; summary(); } });
    form.addEventListener('input', (e) => { const k = e.target.name; if (rules[k] && e.target.getAttribute('aria-invalid') && rules[k](e.target.value) === true) { e.target.removeAttribute('aria-invalid'); RS.$('#err-' + k).textContent = ''; } });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate(2)) { show(2); return; }
      const items = RS.cart.items();
      const bad = items.find((i) => i.q > i.variant.stock);
      if (bad) { RS.$('#co-error').textContent = 'Le stock de « ' + bad.p.name + ' » a changé. Vérifiez votre panier.'; return; }
      const f = form.elements, ref = 'RS-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
      const m = RS.CONFIG.deliveryModes.find((x) => x.id === mode);
      const order = {
        ref, date: new Date().toISOString(),
        customer: { name: f.prenom.value.trim() + ' ' + f.nom.value.trim(), email: f.email.value.trim(), tel: f.tel.value.trim() },
        address: { line: f.adresse.value.trim(), extra: f.complement.value.trim(), city: f.ville.value.trim(), zip: f.cp.value.trim(), country: f.pays.value.trim() },
        delivery: m.label, payment: 'Paiement à la livraison',
        items: items.map((i) => ({ name: i.p.name, variant: i.variant.label, qty: i.q, price: i.variant.price })),
        subtotal: RS.cart.subtotal(), discount: RS.cart.discount(), shipping: RS.cart.shipping(mode), total: RS.cart.total(mode)
      };
      const all = RS.store.get('rs_orders', []); all.push(order); RS.store.set('rs_orders', all);
      RS.store.set('rs_last', order);
      RS.cart.clear();
      location.href = 'confirmation.html';
    });
    show(1);
  }

  function confirmation(box) {
    const o = RS.store.get('rs_last', null);
    if (!o) { box.innerHTML = '<div class="empty"><p>Aucune commande récente.</p><a class="btn btn-primary" href="boutique.html">Explorer la boutique</a></div>'; return; }
    box.innerHTML = `
      <p class="eyebrow">Commande enregistrée</p>
      <h1 class="h2">Merci, ${E(o.customer.name.split(' ')[0])}.</h1>
      <p class="lede small">Votre référence : <strong>${E(o.ref)}</strong>. Conservez-la pour toute question sur votre commande.</p>
      <ul class="lines compact nothumb">${o.items.map((i) => `<li class="line"><div class="line-main"><strong>${E(i.name)}</strong><p class="muted">${E(i.variant)} · quantité ${i.qty}</p></div><div class="line-side"><strong>${RS.money(i.qty * i.price)}</strong></div></li>`).join('')}</ul>
      <dl class="totals"><div><dt>Sous-total</dt><dd>${RS.money(o.subtotal)}</dd></div>${o.discount ? `<div><dt>Réduction</dt><dd>− ${RS.money(o.discount)}</dd></div>` : ''}<div><dt>Livraison (${E(o.delivery)})</dt><dd>${o.shipping === 0 ? 'Offerte' : RS.money(o.shipping)}</dd></div><div class="grand"><dt>Total</dt><dd>${RS.money(o.total)}</dd></div></dl>
      <p class="muted">Livraison à : ${E(o.address.line)}${o.address.extra ? ', ' + E(o.address.extra) : ''}, ${E(o.address.city)}, ${E(o.address.country)}</p>
      <a class="btn btn-primary" href="boutique.html">Continuer mes achats</a>`;
  }
})();
