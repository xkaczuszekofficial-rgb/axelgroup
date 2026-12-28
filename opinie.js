const isAdmin = async () => !!(await db.auth.getSession()).data.session && !!(await db.rpc('is_admin')).data;
const remove = (table, id, reload) => Object.assign(el('button', 'Usuń'), { className: 'btn', onclick: async () => {
  if (!confirm('Na pewno usunąć?')) return;
  const { error } = await db.from(table).delete().eq('id', id);
  if (error) return say(error.message);
  reload();
} });

async function loadPromos() {
  const { data, error } = await db.from('promos').select('*').order('created', { ascending: false }).limit(6);
  if (error) return say(error.message);
  const admin = !$('home') && await isAdmin();
  $('promos').replaceChildren(...data.map(p => {
    const li = el('li', '');
    li.append(el('h3', p.title), el('span', p.body));
    if (admin) li.append(remove('promos', p.id, loadPromos));
    return li;
  }));
  if (!data.length) $('promos').append(el('li', 'Obecnie brak promocji.'));
}

async function loadReviews() {
  const { data, error } = await db.rpc('list_reviews');
  if (error) return say(error.message);
  const user = (await db.auth.getSession()).data.session?.user;
  const admin = await isAdmin();
  $('review').hidden = !user;
  $('reviewList').replaceChildren(...data.map(r => {
    const li = el('li', '');
    li.append(el('h3', r.shop), el('code', '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars)), el('span', `${r.name}: ${r.body}`));
    if (admin) li.append(remove('reviews', r.id, loadReviews));
    return li;
  }));
  if (!data.length) $('reviewList').append(el('li', 'Nie ma jeszcze opinii.'));
}

loadPromos();

if ($('review')) {
  $('rshop').replaceChildren(...SKLEPY.map(s => new Option(s.name)));
  $('review').onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.from('reviews').upsert(
      { user_id: (await db.auth.getSession()).data.session.user.id, shop: $('rshop').value, stars: Number($('stars').value), body: $('rbody').value.trim() },
      { onConflict: 'user_id,shop' });
    if (error) return say(error.message);
    $('review').reset(); say('Zapisano opinię.'); loadReviews();
  };
  const previous = window.loadExtra;
  window.loadExtra = async tab => { await previous(tab); if (tab === 'reviews') loadReviews(); };
  showTab();
}

if ($('promoForm')) $('promoForm').onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.from('promos').insert({ title: $('ptitle').value, body: $('pbody').value });
  if (error) return say(error.message);
  $('promoForm').reset(); say('Dodano promocję.'); loadPromos();
};
