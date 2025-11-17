const { query } = require('../db/connection');

const TABLE_PK_MAP = {
  users: 'id',
  roles: 'id',
  user_roles: 'id',
  documents: 'id',
  document_types: 'id',
  document_status_history: 'id',
  document_attachments: 'id',
  service_types: 'id',
  service_requests: 'id',
  service_request_documents: 'id',
  verification_codes: 'id',
  sessions: 'id',
  notifications: 'id',
  activity_logs: 'id'
};

const buildNotFoundError = (resourceName) => {
  const error = new Error(`${resourceName} not found`);
  error.status = 404;
  return error;
};

const ensureRecordExists = async (table, id, resourceName = 'Resource') => {
  const pk = TABLE_PK_MAP[table];
  if (!pk) {
    throw new Error(`Primary key mapping missing for table ${table}`);
  }
  const result = await query(`SELECT * FROM ${table} WHERE ${pk} = ? LIMIT 1`, [id]);
  if (result.rowCount === 0) {
    throw buildNotFoundError(resourceName);
  }
  return result.rows[0];
};

const recordExists = async (table, id) => {
  const pk = TABLE_PK_MAP[table];
  if (!pk) {
    throw new Error(`Primary key mapping missing for table ${table}`);
  }
  const result = await query(`SELECT ${pk} FROM ${table} WHERE ${pk} = ? LIMIT 1`, [id]);
  return result.rowCount > 0;
};

const ensureUniqueValue = async (table, column, value, excludeId = null, pkOverride = null) => {
  const pk = pkOverride || TABLE_PK_MAP[table];
  if (!pk) {
    throw new Error(`Primary key mapping missing for table ${table}`);
  }

  const params = [value];
  let sql = `SELECT ${pk} FROM ${table} WHERE ${column} = ?`;

  if (excludeId !== null && excludeId !== undefined) {
    sql += ` AND ${pk} != ?`;
    params.push(excludeId);
  }

  const result = await query(sql, params);
  return result.rowCount === 0;
};

module.exports = {
  ensureRecordExists,
  recordExists,
  ensureUniqueValue,
  TABLE_PK_MAP
};

