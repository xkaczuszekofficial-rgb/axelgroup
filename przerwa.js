(async () => {
  const { data: on } = await db.rpc('is_maintenance');
  if (!on) return;
  const user = (await db.auth.getSession()).data.session?.user;
  if (user && (await db.rpc('is_admin')).data) return say('Przerwa techniczna jest włączona. Widzisz stronę jako admin.');
  const screen = el('div', '');
  screen.style.cssText = 'position:fixed;inset:0;z-index:99;background:var(--bg);display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;padding:24px';
  const login = Object.assign(el('button', user ? 'Wyloguj' : 'Logowanie dla admina'), { className: 'btn', onclick: () => $('auth').click() });
  screen.append(el('h1', 'Przerwa techniczna'), el('p', 'Wrócimy niedługo.'), login);
  document.body.append(screen);
  if (user) login.addEventListener('click', () => setTimeout(() => location.reload(), 800));
})();
