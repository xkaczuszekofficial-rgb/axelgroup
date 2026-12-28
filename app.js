const $ = id => document.getElementById(id);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const say = t => $('msg').textContent = t;

for (const s of $('shops') ? SKLEPY : []) {
  const li = el('li', '');
  li.append(el('h3', s.name), el('span', 'Właściciel: ' + s.owner), el('code', s.warp));
  if (s.url) li.append(Object.assign(el('a', 'Odwiedź sklep'), { className: 'btn', href: s.url }));
  $('shops').append(li);
}

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let session = null;

async function refresh() {
  const { data } = await db.auth.getSession();
  session = data.session;
  $('auth').textContent = session ? 'Wyloguj' : 'Zaloguj przez Discord';
  $('wallet').hidden = !session;
  if ($('dashboard')) $('dashboard').hidden = true;
  if ($('dashLink')) $('dashLink').hidden = true;
  $('name').textContent = '';
  if (!session) return;

  const me = await db.from('profiles').select('name, points').eq('id', session.user.id).single();
  if (me.error) return say('Nie udało się pobrać punktów: ' + me.error.message);
  $('name').textContent = me.data.name;
  $('points').textContent = me.data.points.toLocaleString('pl-PL');

  const admin = await db.rpc('is_admin');
  if ($('dashLink')) $('dashLink').hidden = !admin.data;
  if (!admin.data || !$('dashboard')) return;
  const list = await db.from('profiles').select('id, name, points').order('name');
  if (list.error) return say(list.error.message);
  $('user').replaceChildren(...list.data.map(u => new Option(`${u.name}, ${u.points} AP`, u.id)));
  $('dashboard').hidden = false;
}

$('auth').onclick = async () => {
  if (session) { await db.auth.signOut(); return refresh(); }
  const { error } = await db.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: new URL('./', location.href).href } });
  if (error) say('Logowanie nie wyszło: ' + error.message);
};

if ($('form')) $('form').onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter; button.disabled = true;
  const { error } = await db.rpc('add_points', { target: $('user').value, amount: Number($('amount').value) });
  button.disabled = false;
  if (error) return say('Nie nadano punktów: ' + error.message);
  $('form').reset(); say('Nadano punkty.'); refresh();
};

refresh();
