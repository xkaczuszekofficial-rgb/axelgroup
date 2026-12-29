async function loadProjects() {
  const queue = !!$('queue');
  const user = (await db.auth.getSession()).data.session?.user;
  const admin = user ? (await db.rpc('is_admin')).data : false;
  const { data, error } = await db.rpc('list_projects');
  if (error) return say(error.message);
  const list = data.filter(p => queue ? !p.approved : p.approved);
  const act = (text, action) => Object.assign(el('button', text), { className: 'btn', onclick: async () => {
    if (text === 'Usuń' && !confirm('Na pewno usunąć?')) return;
    const res = await action();
    if (res.error) return say(res.error.message);
    loadProjects();
  } });
  $(queue ? 'queue' : 'gallery').replaceChildren(...list.map(p => {
    const li = el('li', '');
    li.append(Object.assign(el('img', ''), { src: p.image, alt: p.title, loading: 'lazy' }),
      el('h3', p.title), el('span', 'Autor: ' + p.name), el('span', p.body), el('code', p.warp));
    if (queue) {
      const coins = Object.assign(el('input', ''), { type: 'number', min: 0, step: 1, placeholder: 'Ile Building Coins' });
      li.append(coins, act('Akceptuj', async () => coins.value === ''
        ? { error: { message: 'Wpisz liczbę coins (może być 0).' } }
        : db.rpc('approve_project', { pid: p.id, coins: Number(coins.value) })));
    }
    else if (user) li.append(act(`${p.liked ? '♥' : '♡'} ${p.likes}`, () => p.liked
      ? db.from('likes').delete().eq('project_id', p.id).eq('user_id', user.id)
      : db.from('likes').insert({ project_id: p.id })));
    else li.append(el('span', '♥ ' + p.likes));
    if (admin) li.append(act('Usuń', () => db.from('projects').delete().eq('id', p.id)));
    return li;
  }));
  if (!list.length) $(queue ? 'queue' : 'gallery').append(el('li', 'Brak projektów.'));
  if ($('project')) $('project').hidden = !user;
}

if ($('project')) {
  $('project').onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.from('projects').insert({ title: $('jtitle').value.trim(), body: $('jbody').value.trim(),
      image: $('jimage').value.trim(), warp: $('jwarp').value.trim() });
    if (error) return say(error.message);
    $('project').reset(); say('Wysłano do akceptacji.');
  };
  const before = window.loadExtra;
  window.loadExtra = async tab => { await before(tab); if (tab === 'projects') loadProjects(); };
  showTab();
}
if ($('queue')) loadProjects();
