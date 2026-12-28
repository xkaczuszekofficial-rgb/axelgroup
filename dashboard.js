function addForm(id, table, values, message) {
  $(id).onsubmit = async e => {
    e.preventDefault();
    const { error } = await db.from(table).insert(values());
    if (error) return say(error.message);
    $(id).reset(); say(message);
  };
}
addForm('add', 'rewards', () => ({ name: $('rname').value, info: $('rinfo').value, cost: Number($('rcost').value) }), 'Dodano nagrodę.');
addForm('newCode', 'codes', () => ({ code: $('ncode').value.trim().toUpperCase(),
  points: Number($('npoints').value), max_uses: Number($('nuses').value) }), 'Kod utworzony.');
