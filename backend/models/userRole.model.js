const { query } = require('../db/connection');

const formatUserRole = (row) => ({
  id: row.id,
  user_id: row.user_id,
  role_id: row.role_id,
  created_at: row.created_at,
  user: row.user_id
    ? {
        id: row.user_id,
        first_name: row.user_first_name,
        last_name: row.user_last_name,
        email: row.user_email
      }
    : null,
  role: row.role_id
    ? {
        id: row.role_id,
        name: row.role_name
      }
    : null
});

const buildBaseSelect = () => `
  SELECT
    ur.id,
    ur.user_id,
    ur.role_id,
    ur.created_at,
    u.first_name AS user_first_name,
    u.last_name AS user_last_name,
    u.email AS user_email,
    r.name AS role_name
  FROM user_roles ur
  LEFT JOIN users u ON u.id = ur.user_id
  LEFT JOIN roles r ON r.id = ur.role_id
`;

const findById = async (id) => {
  let sql = buildBaseSelect();
  sql += ' WHERE ur.id = ? LIMIT 1';
  const result = await query(sql, [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return formatUserRole(result.rows[0]);
};

const findAll = async (filters = {}) => {
  const { user_id, role_id } = filters;
  const filtersList = [];
  const params = [];

  let sql = buildBaseSelect();

  // Simple filtering: only add WHERE clause for given user_id or role_id
  if (user_id) {
    filtersList.push('ur.user_id = ?');
    params.push(user_id);
    console.log('user_id------------------------------------>', user_id);
  }
  if (role_id) {
    filtersList.push('ur.role_id = ?');
    console.log('role_id------------------------------------>', role_id);
    params.push(role_id);
  }
  console.log('filtersList------------------------------------>', filtersList);

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }
  sql += ' ORDER BY ur.created_at DESC';

  const result = await query(sql, params);
  return result.rows.map(formatUserRole);

};

const findByUserAndRole = async (userId, roleId) => {
  const result = await query(
    'SELECT id FROM user_roles WHERE user_id = ? AND role_id = ? LIMIT 1',
    [userId, roleId]
  );
  return result.rows[0] || null;
};

const findByUserId = async (userId) => {
  const result = await query(
    `SELECT
      ur.id,
      ur.role_id,
      r.name,
      ur.created_at
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = ?
    ORDER BY r.name ASC`,
    [userId]
  );
  return result.rows.map((row) => ({
    assignment_id: row.id,
    role_id: row.role_id,
    role_name: row.name,
    assigned_at: row.created_at
  }));
};

const create = async (user_id, role_id) => {
  const result = await query(
    'INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)',
    [user_id, role_id]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { user_id, role_id } = updates;
  const currentResult = await query('SELECT user_id, role_id FROM user_roles WHERE id = ?', [id]);
  if (currentResult.rowCount === 0) {
    return null;
  }
  const current = currentResult.rows[0];

  const nextUserId = user_id !== undefined ? user_id : current.user_id;
  const nextRoleId = role_id !== undefined ? role_id : current.role_id;

  const fields = [];
  const values = [];

  if (user_id !== undefined) {
    fields.push('user_id = ?');
    values.push(user_id);
  }

  if (role_id !== undefined) {
    fields.push('role_id = ?');
    values.push(role_id);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE user_roles SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM user_roles WHERE id = ?', [id]);
};

const deleteByUserId = async (userId) => {
  await query('DELETE FROM user_roles WHERE user_id = ?', [userId]);
};

const deleteByUserIdAndRoleIds = async (userId, roleIds) => {
  if (!Array.isArray(roleIds) || roleIds.length === 0) {
    return;
  }
  const placeholders = roleIds.map(() => '?').join(', ');
  await query(
    `DELETE FROM user_roles WHERE user_id = ? AND role_id IN (${placeholders})`,
    [userId, ...roleIds]
  );
};

const createMany = async (userId, roleIds) => {
  if (!Array.isArray(roleIds) || roleIds.length === 0) {
    return [];
  }
  const rolePlaceholders = roleIds.map(() => '(?, ?)').join(', ');
  const roleParams = roleIds.flatMap((roleId) => [userId, roleId]);
  await query(
    `INSERT INTO user_roles (user_id, role_id) VALUES ${rolePlaceholders}`,
    roleParams
  );
  return await findByUserId(userId);
};

const checkDuplicate = async (userId, roleId, excludeId = null) => {
  let sql = 'SELECT id FROM user_roles WHERE user_id = ? AND role_id = ?';
  const params = [userId, roleId];
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  sql += ' LIMIT 1';
  const result = await query(sql, params);
  return result.rowCount > 0;
};

module.exports = {
  findById,
  findAll,
  findByUserAndRole,
  findByUserId,
  create,
  update,
  deleteById,
  deleteByUserId,
  deleteByUserIdAndRoleIds,
  createMany,
  checkDuplicate
};

