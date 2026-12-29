async function loadContests() {
  const manage = !!$('manage');
  const box = $(manage ? 'manage' : 'contestList');
  const user = (await db.auth.getSession()).data.session?.user;
  const [c, e, p] = await Promise.all([
    db.from('contests').select('*').order('ends', { ascending: false }),
    db.from('entries').select('*'), db.rpc('list_projects')]);
  const error = c.error || e.error || p.error;
  if (error) return say(error.message);
  const mine = user ? (await db.from('projects').select('id, title').eq('user_id', user.id).eq('approved', true)).data || [] : [];
  const act = (text, action) => Object.assign(el('button', text), { className: 'btn', onclick: async () => {
    const res = await action();
    if (!res) return;
    if (res.error) return say(res.error.message);
    say('Gotowe.'); loadContests();
  } });
  box.replaceChildren(...c.data.map(k => {
    const li = el('li', '');
    const entries = e.data.filter(x => x.contest_id === k.id);
    li.append(el('h3', k.title), el('span', k.body), el('code', `Do ${k.ends}, zgłoszeń: ${entries.length}`));
    if (k.winner) li.append(el('span', 'Wygrywa ' + k.winner));
    const open = !k.winner && k.ends >= new Date().toLocaleDateString('sv-SE');
    const select = el('select', '');
    if (!manage && open && mine.length) {
      select.append(...mine.map(m => new Option(m.title, m.id)));
      li.append(select, act('Zgłoś projekt', () => db.rpc('join_contest', { cid: k.id, pid: select.value })));
    } else if (!manage && open) li.append(el('span', 'Aby wziąć udział, zaloguj się i miej zaakceptowany projekt.'));
    if (manage && !k.winner && entries.length) {
      for (const x of entries) {
        const j = p.data.find(j => j.id === x.project_id);
        if (j) select.append(new Option(`${j.name}: ${j.title}`, j.id));
      }
      const coins = Object.assign(el('input', ''), { type: 'number', min: 0, step: 1, placeholder: 'Ile BC dla zwycięzcy' });
      li.append(select, coins, act('Rozstrzygnij', () => coins.value !== '' && confirm('Zakończyć konkurs?') &&
        db.rpc('finish_contest', { cid: k.id, pid: select.value, coins: Number(coins.value) })));
    }
    if (manage) li.append(act('Usuń', () => confirm('Na pewno usunąć?') && db.from('contests').delete().eq('id', k.id)));
    return li;
  }));
  if (!c.data.length) box.append(el('li', 'Nie ma jeszcze konkursów.'));
}

if ($('contestList')) {
  const before = window.loadExtra;
  window.loadExtra = async tab => { await before(tab); if (tab === 'contests') loadContests(); };
  showTab();
}
if ($('manage')) {
  loadContests();
  $('contestForm').onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.from('contests').insert({ title: $('ktitle').value, body: $('kbody').value, ends: $('kends').value });
    if (error) return say(error.message);
    $('contestForm').reset(); say('Dodano konkurs.'); loadContests();
  };
}
