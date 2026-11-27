/* Favoris : conservés dans le navigateur (localStorage). */
(function () {
  const RS = window.RS, KEY = 'rs_fav';
  RS.fav = {
    list() { return RS.store.get(KEY, []).filter((id) => RS.byId(id)); },
    has(id) { return this.list().indexOf(id) !== -1; },
    toggle(id) {
      const l = this.list(), i = l.indexOf(id);
      if (i === -1) l.push(id); else l.splice(i, 1);
      RS.store.set(KEY, l);
      this.sync();
      return i === -1;
    },
    sync() {
      const n = this.list().length;
      RS.$$('[data-fav-count]').forEach((e) => { e.textContent = n; e.hidden = n === 0; });
      RS.$$('[data-fav]').forEach((b) => {
        const on = this.has(b.dataset.fav);
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', (on ? 'Retirer des favoris : ' : 'Ajouter aux favoris : ') + (RS.byId(b.dataset.fav) || {}).name);
      });
    }
  };
  RS.ready(() => {
    RS.fav.sync();
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-fav]'); if (!b) return;
      const on = RS.fav.toggle(b.dataset.fav);
      RS.toast(on ? 'Ajouté aux favoris' : 'Retiré des favoris');
      if (document.body.dataset.page === 'favoris') RS.renderFavPage();
    });
    RS.renderFavPage();
  });
  RS.renderFavPage = () => {
    const box = RS.$('#fav-list'); if (!box) return;
    const l = RS.fav.list();
    box.innerHTML = l.length
      ? `<div class="grid">${l.map((id) => RS.cardHTML(RS.byId(id))).join('')}</div>`
      : '<div class="empty"><p>Vous n’avez encore aucun favori.</p><a class="btn btn-primary" href="boutique.html">Explorer la boutique</a></div>';
    RS.fav.sync();
  };
  window.addEventListener('storage', () => RS.fav.sync());
})();
