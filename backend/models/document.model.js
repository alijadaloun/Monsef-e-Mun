const { query } = require('../db/connection');

const formatDocumentRecord = (row) => ({
  id: row.id,
  user_id: row.user_id,
  document_type_id: row.document_type_id,
  status: row.status,
  created_at: row.created_at,
  updated_at: row.updated_at,
  user: row.user_id
    ? {
        id: row.user_id,
        first_name: row.user_first_name,
        last_name: row.user_last_name,
        email: row.user_email
      }
    : null,
  document_type: row.document_type_id
    ? {
        id: row.document_type_id,
        name: row.document_type_name,
        description: row.document_type_description,
        requires_approval: row.document_type_requires_approval === 1 || row.document_type_requires_approval === true
      }
    : null
});

const buildBaseDocumentSelect = () => `
  SELECT
    d.id,
    d.user_id,
    d.document_type_id,
    d.status,
    d.created_at,
    d.updated_at,
    u.first_name AS user_first_name,
    u.last_name AS user_last_name,
    u.email AS user_email,
    dt.name AS document_type_name,
    dt.description AS document_type_description,
    dt.requires_approval AS document_type_requires_approval
  FROM documents d
  LEFT JOIN users u ON u.id = d.user_id
  LEFT JOIN document_types dt ON dt.id = d.document_type_id
`;

const findById = async (id) => {
  let sql = buildBaseDocumentSelect();
  sql += ' WHERE d.id = ? LIMIT 1';
  const result = await query(sql, [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return formatDocumentRecord(result.rows[0]);
};

const findAll = async (filters = {}) => {
  const { status, user_id, document_type_id } = filters;
  const filtersList = [];
  const params = [];

  let sql = buildBaseDocumentSelect();

  if (status) {
    filtersList.push('d.status = ?');
    params.push(status);
  }

  if (user_id) {
    filtersList.push('d.user_id = ?');
    params.push(user_id);
  }

  if (document_type_id) {
    filtersList.push('d.document_type_id = ?');
    params.push(document_type_id);
  }

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }

  sql += ' ORDER BY d.created_at DESC';

  const result = await query(sql, params);
  return result.rows.map(formatDocumentRecord);
};

const findByUserId = async (userId) => {
  let sql = buildBaseDocumentSelect();
  sql += ' WHERE d.user_id = ? ORDER BY d.created_at DESC';
  const result = await query(sql, [userId]);
  return result.rows.map(formatDocumentRecord);
};

const create = async (documentData) => {
  const { id, user_id, document_type_id, status = 'pending' } = documentData;
  await query(
    'INSERT INTO documents (id, user_id, document_type_id, status) VALUES (?, ?, ?, ?)',
    [id, user_id, document_type_id, status]
  );
  return await findById(id);
};

const update = async (id, documentData) => {
  const fields = [];
  const values = [];
  
  if (documentData.user_id !== undefined) { fields.push('user_id = ?'); values.push(documentData.user_id); }
  if (documentData.document_type_id !== undefined) { fields.push('document_type_id = ?'); values.push(documentData.document_type_id); }
  if (documentData.status !== undefined) { fields.push('status = ?'); values.push(documentData.status); }

  if (fields.length === 0) return await findById(id);
  
  values.push(id);
  await query(`UPDATE documents SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM documents WHERE id = ?', [id]);
};

const hasAttachments = async (id) => {
  const result = await query('SELECT id FROM document_attachments WHERE document_id = ?', [id]);
  return result.rowCount > 0;
};

const hasLinkedRequests = async (id) => {
  const result = await query('SELECT id FROM service_request_documents WHERE document_id = ?', [id]);
  return result.rowCount > 0;
};

module.exports = {
  findById,
  findAll,
  findByUserId,
  create,
  update,
  deleteById,
  hasAttachments,
  hasLinkedRequests
};

