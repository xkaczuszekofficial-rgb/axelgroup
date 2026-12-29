function showTab() {
  const current = { '#nagrody': 'rewards', '#ranking': 'ranking', '#konto': 'account', '#konkursy': 'contests', '#projekty': 'projects' }[location.hash] || 'home';
  for (const id of ['home', 'rewards', 'ranking', 'account', 'contests', 'projects']) $(id).hidden = id !== current;
  if (current === 'rewards') loadRewards();
  else window.loadExtra?.(current);
}

function button(text, action) {
  const b = Object.assign(el('button', text), { className: 'btn' });
  b.onclick = async () => {
    b.disabled = true;
    const { error } = await action();
    say(error ? error.message : 'Gotowe.');
    await refresh();
    await loadRewards();
    b.disabled = false;
  };
  return b;
}

async function loadRewards() {
  const user = (await db.auth.getSession()).data.session?.user;
  const admin = user ? (await db.rpc('is_admin')).data : false;
  const list = await db.from('rewards').select('*').eq('active', true).order('cost');
  if (list.error) return say(list.error.message);
  $('prizes').replaceChildren(...list.data.map(r => {
    const li = el('li', '');
    li.append(el('h3', r.name), el('span', r.info), el('code', r.cost + ' BC'));
    if (user) li.append(button('Odbierz', async () =>
      confirm(`Wydać ${r.cost} BC na: ${r.name}?`) ? db.rpc('redeem', { reward: r.id }) : {}));
    if (admin) li.append(button('Usuń', () => db.from('rewards').update({ active: false }).eq('id', r.id)));
    return li;
  }));
  if (!list.data.length) $('prizes').append(el('li', 'Nie ma jeszcze nagród.'));
  $('history').hidden = !user;
  if (!user) return $('orders').replaceChildren();

  let query = db.from('orders').select('*, profiles(name)').order('created', { ascending: false }).limit(50);
  if (!admin) query = query.eq('user_id', user.id);
  const orders = await query;
  if (orders.error) return say(orders.error.message);
  $('orders').replaceChildren(...orders.data.map(o => {
    const li = el('li', `${o.profiles?.name ?? ''}: ${o.name} (${o.cost} BC), ${o.status} `);
    if (admin && o.status === 'czeka') li.append(
      button('Wydane', () => db.rpc('close_order', { order_id: o.id, refund: false })),
      button('Anuluj i zwróć', () => db.rpc('close_order', { order_id: o.id, refund: true })));
    return li;
  }));
}

window.addEventListener('hashchange', showTab);
db.auth.onAuthStateChange(() => setTimeout(showTab, 0));
showTab();
