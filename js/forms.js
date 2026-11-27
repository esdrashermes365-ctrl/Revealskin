/* Formulaire de contact. Envoi réel uniquement si CONFIG.formEndpoint est renseigné. */
(function () {
  const RS = window.RS;
  RS.ready(() => {
    const f = RS.$('#contact-form'); if (!f) return;
    const msg = RS.$('#contact-msg');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = f.name.value.trim(), email = f.email.value.trim(), text = f.message.value.trim();
      const errs = { name: name.length < 2 && 'Indiquez votre nom.', email: !RS.emailOk(email) && 'Saisissez une adresse e-mail valide.', message: text.length < 10 && 'Votre message est trop court.' };
      let first = null;
      Object.keys(errs).forEach((k) => {
        const el = f.elements[k], out = RS.$('#err-c-' + k);
        out.textContent = errs[k] || '';
        if (errs[k]) { el.setAttribute('aria-invalid', 'true'); if (!first) first = el; } else el.removeAttribute('aria-invalid');
      });
      if (first) { first.focus(); return; }
      if (!RS.CONFIG.formEndpoint) { msg.textContent = 'Le formulaire n’est pas encore relié à une boîte de réception. Votre message n’a pas été envoyé.'; return; }
      try { await RS.postJSON(RS.CONFIG.formEndpoint, { name, email, message: text.slice(0, 4000) }); msg.textContent = 'Message envoyé. Nous vous répondrons par e-mail.'; f.reset(); }
      catch (err) { msg.textContent = 'L’envoi a échoué. Réessayez dans un instant.'; }
    });
  });
})();
