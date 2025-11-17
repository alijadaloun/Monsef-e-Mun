const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, document_id, file_url, created_at FROM document_attachments WHERE id = ? LIMIT 1', [id]);
  return result.rows[0] || null;
};

const findAll = async (filters = {}) => {
  const { document_id } = filters;
  const params = [];
  let sql = 'SELECT id, document_id, file_url, created_at FROM document_attachments';

  if (document_id) {
    sql += ' WHERE document_id = ?';
    params.push(document_id);
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

const findByDocumentId = async (documentId) => {
  const result = await query(
    'SELECT id, document_id, file_url, created_at FROM document_attachments WHERE document_id = ? ORDER BY created_at DESC',
    [documentId]
  );
  return result.rows;
};

const create = async (data) => {
  const { id, document_id, file_url } = data;
  await query(
    'INSERT INTO document_attachments (id, document_id, file_url) VALUES (?, ?, ?)',
    [id, document_id, file_url]
  );
  return await findById(id);
};

const update = async (id, file_url) => {
  await query('UPDATE document_attachments SET file_url = ? WHERE id = ?', [file_url, id]);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM document_attachments WHERE id = ?', [id]);
};

module.exports = {
  findById,
  findAll,
  findByDocumentId,
  create,
  update,
  deleteById
};

