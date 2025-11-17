const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, user_id, title, message, is_read, created_at FROM notifications WHERE id = ? LIMIT 1', [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return {
    id: result.rows[0].id,
    user_id: result.rows[0].user_id,
    title: result.rows[0].title,
    message: result.rows[0].message,
    is_read: result.rows[0].is_read === 1 || result.rows[0].is_read === true,
    created_at: result.rows[0].created_at
  };
};

const findAll = async (filters = {}) => {
  const { user_id, is_read } = filters;
  const filtersList = [];
  const params = [];

  let sql = 'SELECT id, user_id, title, message, is_read, created_at FROM notifications';

  if (user_id) {
    filtersList.push('user_id = ?');
    params.push(user_id);
  }

  if (is_read !== undefined) {
    filtersList.push('is_read = ?');
    params.push(is_read === 'true' ? 1 : 0);
  }

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows.map((row) => ({
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    message: row.message,
    is_read: row.is_read === 1 || row.is_read === true,
    created_at: row.created_at
  }));
};

const findByUserId = async (userId) => {
  const result = await query(
    'SELECT id, user_id, title, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return result.rows.map((row) => ({
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    message: row.message,
    is_read: row.is_read === 1 || row.is_read === true,
    created_at: row.created_at
  }));
};

const create = async (data) => {
  const { user_id, title, message, is_read = false } = data;
  const result = await query(
    'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, ?)',
    [user_id, title, message, is_read ? 1 : 0]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { title, message, is_read } = updates;
  const fields = [];
  const values = [];

  if (title !== undefined) {
    fields.push('title = ?');
    values.push(title);
  }

  if (message !== undefined) {
    fields.push('message = ?');
    values.push(message);
  }

  if (is_read !== undefined) {
    fields.push('is_read = ?');
    values.push(is_read ? 1 : 0);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE notifications SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const markAsRead = async (id) => {
  await query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
  return await findById(id);
};

const markAllAsReadForUser = async (userId) => {
  await query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
};

const deleteById = async (id) => {
  await query('DELETE FROM notifications WHERE id = ?', [id]);
};

module.exports = {
  findById,
  findAll,
  findByUserId,
  create,
  update,
  markAsRead,
  markAllAsReadForUser,
  deleteById
};

