const { query } = require('../db/connection');

const formatUserRecord = (userRow) => {
  const roles = userRow.roles
    ? userRow.roles.split(',').filter((role) => role !== '')
    : [];

  return {
    id: userRow.id,
    first_name: userRow.first_name,
    last_name: userRow.last_name,
    email: userRow.email,
    phone: userRow.phone,
    is_active: userRow.is_active === 1 || userRow.is_active === true,
    is_email_verified: userRow.is_email_verified === 1 || userRow.is_email_verified === true,
    created_at: userRow.created_at,
    updated_at: userRow.updated_at,
    roles
  };
};

const buildBaseUserSelect = () => `
  SELECT 
    u.id,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    u.is_active,
    u.is_email_verified,
    u.created_at,
    u.updated_at,
    COALESCE(GROUP_CONCAT(DISTINCT r.name ORDER BY r.name SEPARATOR ','), '') AS roles
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  LEFT JOIN roles r ON r.id = ur.role_id
`;

const findById = async (id) => {
  let sql = buildBaseUserSelect();
  sql += ' WHERE u.id = ? GROUP BY u.id, u.first_name, u.last_name, u.email, u.phone, u.is_active, u.is_email_verified, u.created_at, u.updated_at LIMIT 1';

  const result = await query(sql, [id]);
  if (result.rowCount === 0) {
    return null;
  }

  return formatUserRecord(result.rows[0]);
};

const findAll = async (filters = {}) => {
  const { role, is_active, name } = filters;
  let baseSql = buildBaseUserSelect();
  const queryParams = [];
  let whereClause = '';

  const where = [];
  if (role) {
    where.push('r.name = ?');
    queryParams.push(role);
  }
  if (is_active !== undefined) {
    where.push('u.is_active = ?');
    queryParams.push(is_active === 'true' || is_active === true ? 1 : 0);
  }
  if (name) {
    where.push('(u.first_name LIKE ? OR u.last_name LIKE ?)');
    queryParams.push(`%${name}%`, `%${name}%`);
  }
  if (where.length > 0) {
    whereClause += ' WHERE ' + where.join(' AND ');
  }
  const sql =
    baseSql + whereClause + ' GROUP BY u.id, u.first_name, u.last_name, u.email, u.phone, u.is_active, u.is_email_verified, u.created_at, u.updated_at';
  const result = await query(sql, queryParams);
  return result.rows.map(formatUserRecord);
};

const findByEmail = async (email) => {
  if (!email) {
    return null;
  }
  
  const result = await query('SELECT * FROM users WHERE email = ?', [email.trim()]);
  if (result.rowCount === 0) {
    return null;
  }
  
  const user = result.rows[0];
  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone,
    password_hash: user.password_hash,
    is_active: user.is_active === 1 || user.is_active === true,
    is_email_verified: user.is_email_verified === 1 || user.is_email_verified === true,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
};

const findByPhone = async (phone) => {
  const result = await query('SELECT * FROM users WHERE phone = ?', [phone]);
  return result.rows[0] || null;
};

const create = async (userData) => {
  const { id, first_name, last_name, email, phone, password_hash, is_active = true, is_email_verified = false } = userData;
  await query(
    'INSERT INTO users (id, first_name, last_name, email, phone, password_hash, is_active, is_email_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, first_name, last_name, email, phone || null, password_hash, is_active ? 1 : 0, is_email_verified ? 1 : 0]
  );
  return await findById(id);
};

const update = async (id, userData) => {
  const fields = [];
  const values = [];
  
  if (userData.first_name !== undefined) { fields.push('first_name = ?'); values.push(userData.first_name); }
  if (userData.last_name !== undefined) { fields.push('last_name = ?'); values.push(userData.last_name); }
  if (userData.email !== undefined) { fields.push('email = ?'); values.push(userData.email); }
  if (userData.phone !== undefined) { fields.push('phone = ?'); values.push(userData.phone || null); }
  if (userData.password_hash !== undefined) { fields.push('password_hash = ?'); values.push(userData.password_hash); }
  if (userData.is_active !== undefined) { fields.push('is_active = ?'); values.push(userData.is_active ? 1 : 0); }
  if (userData.is_email_verified !== undefined) { fields.push('is_email_verified = ?'); values.push(userData.is_email_verified ? 1 : 0); }

  if (fields.length === 0) return await findById(id);
  
  values.push(id);
  await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deactivate = async (id) => {
  await query('UPDATE users SET is_active = 0 WHERE id = ?', [id]);
  return await findById(id);
};

const reactivate = async (id) => {
  await query('UPDATE users SET is_active = 1 WHERE id = ?', [id]);
  return await findById(id);
};

const verifyEmail = async (id) => {
  await query('UPDATE users SET is_email_verified = 1 WHERE id = ?', [id]);
  return await findById(id);
};

module.exports = {
  findById,
  findAll,
  findByEmail,
  findByPhone,
  create,
  update,
  deactivate,
  reactivate,
  verifyEmail
};

