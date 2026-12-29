window.loadExtra = async tab => {
  const user = (await db.auth.getSession()).data.session?.user;
  if (tab === 'ranking') {
    const { data, error } = user ? await db.rpc('ranking') : { data: [] };
    if (error) return say(error.message);
    $('top').replaceChildren(...data.map(p => el('li', `${p.name}: ${p.points} BC`)));
    $('guest').hidden = !!user;
  }
  if (tab === 'account') {
    $('codeForm').hidden = !user;
    if (!user) return $('hist').replaceChildren(el('li', 'Zaloguj się, żeby zobaczyć historię.'));
    const { data, error } = await db.from('history').select('*').order('id', { ascending: false }).limit(30);
    if (error) return say(error.message);
    $('hist').replaceChildren(...data.map(h =>
      el('li', `${new Date(h.created).toLocaleString('pl-PL')}: ${h.delta > 0 ? '+' : ''}${h.delta} BC`)));
  }
};

$('codeForm').onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.rpc('use_code', { p_code: $('code').value });
  if (error) return say(error.message);
  $('codeForm').reset(); say('Kod przyjęty.'); await refresh(); loadExtra('account');
};

showTab();
