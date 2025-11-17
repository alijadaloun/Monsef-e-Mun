const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, name, created_at FROM roles WHERE id = ? LIMIT 1', [id]);
  return result.rows[0] || null;
};

const findAll = async () => {
  const result = await query('SELECT id, name, created_at FROM roles ORDER BY name ASC');
  return result.rows;
};

const findByName = async (name) => {
  const result = await query('SELECT id, name, created_at FROM roles WHERE name = ? LIMIT 1', [name]);
  return result.rows[0] || null;
};

const create = async (name) => {
  const result = await query('INSERT INTO roles (name) VALUES (?)', [name]);
  return await findById(result.insertId);
};

const update = async (id, name) => {
  await query('UPDATE roles SET name = ? WHERE id = ?', [name, id]);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM roles WHERE id = ?', [id]);
};

const hasUserAssignments = async (id) => {
  const result = await query('SELECT id FROM user_roles WHERE role_id = ?', [id]);
  return result.rowCount > 0;
};

const getRoleMembers = async (id) => {
  const result = await query(
    `SELECT
      u.id,
      u.first_name,
      u.last_name,
      u.email,
      u.is_active
    FROM user_roles ur
    JOIN users u ON u.id = ur.user_id
    WHERE ur.role_id = ?
    ORDER BY u.first_name ASC`,
    [id]
  );
  return result.rows.map((row) => ({
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    is_active: row.is_active === 1 || row.is_active === true
  }));
};

module.exports = {
  findById,
  findAll,
  findByName,
  create,
  update,
  deleteById,
  hasUserAssignments,
  getRoleMembers
};

