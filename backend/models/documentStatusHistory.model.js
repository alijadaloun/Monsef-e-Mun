const { query } = require('../db/connection');

const formatHistoryEntry = (row) => ({
  id: row.id,
  document_id: row.document_id,
  old_status: row.old_status,
  new_status: row.new_status,
  changed_by: row.changed_by,
  reason: row.reason,
  created_at: row.created_at,
  changed_by_user: row.changed_by
    ? {
        id: row.changed_by,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email
      }
    : null
});

const buildBaseSelect = () => `
  SELECT
    h.id,
    h.document_id,
    h.old_status,
    h.new_status,
    h.changed_by,
    h.reason,
    h.created_at,
    u.first_name,
    u.last_name,
    u.email
  FROM document_status_history h
  LEFT JOIN users u ON u.id = h.changed_by
`;

const findById = async (id) => {
  let sql = buildBaseSelect();
  sql += ' WHERE h.id = ? LIMIT 1';
  const result = await query(sql, [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return formatHistoryEntry(result.rows[0]);
};

const findAll = async (filters = {}) => {
  const { document_id } = filters;
  const params = [];
  let sql = buildBaseSelect();

  if (document_id) {
    sql += ' WHERE h.document_id = ?';
    params.push(document_id);
  }

  sql += ' ORDER BY h.created_at DESC';

  const result = await query(sql, params);
  return result.rows.map(formatHistoryEntry);
};

const findByDocumentId = async (documentId) => {
  let sql = buildBaseSelect();
  sql += ' WHERE h.document_id = ? ORDER BY h.created_at DESC';
  const result = await query(sql, [documentId]);
  return result.rows.map(formatHistoryEntry);
};

const create = async (data) => {
  const { document_id, old_status, new_status, changed_by, reason } = data;
  const result = await query(
    `INSERT INTO document_status_history (document_id, old_status, new_status, changed_by, reason)
     VALUES (?, ?, ?, ?, ?)`,
    [document_id, old_status || null, new_status, changed_by, reason || null]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { old_status, new_status, reason } = updates;
  const fields = [];
  const values = [];

  if (old_status !== undefined) {
    fields.push('old_status = ?');
    values.push(old_status);
  }

  if (new_status !== undefined) {
    fields.push('new_status = ?');
    values.push(new_status);
  }

  if (reason !== undefined) {
    fields.push('reason = ?');
    values.push(reason || null);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE document_status_history SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM document_status_history WHERE id = ?', [id]);
};

const deleteByDocumentId = async (documentId) => {
  await query('DELETE FROM document_status_history WHERE document_id = ?', [documentId]);
};

module.exports = {
  findById,
  findAll,
  findByDocumentId,
  create,
  update,
  deleteById,
  deleteByDocumentId
};

