const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, user_id, refresh_token, created_at, expires_at FROM sessions WHERE id = ? LIMIT 1', [id]);
  return result.rows[0] || null;
};

const findAll = async (filters = {}) => {
  const { user_id } = filters;
  const params = [];
  let sql = 'SELECT id, user_id, refresh_token, created_at, expires_at FROM sessions';

  if (user_id) {
    sql += ' WHERE user_id = ?';
    params.push(user_id);
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

const findByRefreshToken = async (refreshToken) => {
  const result = await query('SELECT id, user_id, refresh_token, created_at, expires_at FROM sessions WHERE refresh_token = ? LIMIT 1', [refreshToken]);
  return result.rows[0] || null;
};

const create = async (data) => {
  const { user_id, refresh_token, expires_at } = data;
  const result = await query(
    'INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES (?, ?, ?)',
    [user_id, refresh_token, expires_at]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { refresh_token, expires_at } = updates;
  const fields = [];
  const values = [];

  if (refresh_token !== undefined) {
    fields.push('refresh_token = ?');
    values.push(refresh_token);
  }

  if (expires_at !== undefined) {
    fields.push('expires_at = ?');
    values.push(expires_at);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM sessions WHERE id = ?', [id]);
};

const deleteByRefreshToken = async (refreshToken) => {
  await query('DELETE FROM sessions WHERE refresh_token = ?', [refreshToken]);
};

module.exports = {
  findById,
  findAll,
  findByRefreshToken,
  create,
  update,
  deleteById,
  deleteByRefreshToken
};

