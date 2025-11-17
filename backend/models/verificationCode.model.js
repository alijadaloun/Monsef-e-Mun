const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, user_id, code, type, expires_at, created_at FROM verification_codes WHERE id = ? LIMIT 1', [id]);
  return result.rows[0] || null;
};

const findAll = async (filters = {}) => {
  const { user_id, type } = filters;
  const filtersList = [];
  const params = [];

  let sql = 'SELECT id, user_id, code, type, expires_at, created_at FROM verification_codes';

  if (user_id) {
    filtersList.push('user_id = ?');
    params.push(user_id);
  }

  if (type) {
    filtersList.push('type = ?');
    params.push(type);
  }

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

const findByUserCodeAndType = async (userId, code, type) => {
  const result = await query(
    `SELECT id, user_id, code, type, expires_at, created_at
     FROM verification_codes
     WHERE user_id = ? AND code = ? AND type = ?
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId, code, type]
  );
  return result.rows[0] || null;
};

const create = async (data) => {
  const { user_id, code, type, expires_at } = data;
  await query(
    'INSERT INTO verification_codes (user_id, code, type, expires_at) VALUES (?, ?, ?, ?)',
    [user_id, code, type, expires_at]
  );
  const inserted = await query(
    'SELECT id, user_id, code, type, expires_at, created_at FROM verification_codes WHERE user_id = ? AND code = ? ORDER BY id DESC LIMIT 1',
    [user_id, code]
  );
  return inserted.rows[0];
};

const update = async (id, updates) => {
  const { code, type, expires_at } = updates;
  const fields = [];
  const values = [];

  if (code !== undefined) {
    fields.push('code = ?');
    values.push(code);
  }

  if (type !== undefined) {
    fields.push('type = ?');
    values.push(type);
  }

  if (expires_at !== undefined) {
    fields.push('expires_at = ?');
    values.push(expires_at);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE verification_codes SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM verification_codes WHERE id = ?', [id]);
};

module.exports = {
  findById,
  findAll,
  findByUserCodeAndType,
  create,
  update,
  deleteById
};

