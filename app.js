const $ = id => document.getElementById(id);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const say = t => $('msg').textContent = t;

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
  $('user').replaceChildren(...list.data.map(u => new Option(`${u.name}, ${u.points} BC`, u.id)));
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
  const { error } = await db.rpc('give_coins', { target: $('user').value, coins: Number($('amount').value) });
  button.disabled = false;
  if (error) return say('Nie nadano punktów: ' + error.message);
  $('form').reset(); say('Nadano punkty.'); refresh();
};

refresh();
