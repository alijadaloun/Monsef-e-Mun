const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, service_request_id, document_id, created_at FROM service_request_documents WHERE id = ? LIMIT 1', [id]);
  return result.rows[0] || null;
};

const findAll = async (filters = {}) => {
  const { service_request_id, document_id } = filters;
  const filtersList = [];
  const params = [];

  let sql = 'SELECT id, service_request_id, document_id, created_at FROM service_request_documents';

  if (service_request_id) {
    filtersList.push('service_request_id = ?');
    params.push(service_request_id);
  }

  if (document_id) {
    filtersList.push('document_id = ?');
    params.push(document_id);
  }

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

const findByServiceRequestId = async (serviceRequestId) => {
  const result = await query(
    'SELECT id, service_request_id, document_id, created_at FROM service_request_documents WHERE service_request_id = ? ORDER BY created_at DESC',
    [serviceRequestId]
  );
  return result.rows;
};

const findByServiceRequestAndDocument = async (serviceRequestId, documentId) => {
  const result = await query(
    'SELECT id FROM service_request_documents WHERE service_request_id = ? AND document_id = ? LIMIT 1',
    [serviceRequestId, documentId]
  );
  return result.rows[0] || null;
};

const findByServiceRequestIdWithDetails = async (serviceRequestId) => {
  const result = await query(
    `SELECT
      srd.id,
      srd.document_id,
      d.status,
      d.document_type_id,
      dt.name AS document_type_name
    FROM service_request_documents srd
    JOIN documents d ON d.id = srd.document_id
    LEFT JOIN document_types dt ON dt.id = d.document_type_id
    WHERE srd.service_request_id = ?
    ORDER BY srd.created_at DESC`,
    [serviceRequestId]
  );
  return result.rows.map((row) => ({
    id: row.id,
    document_id: row.document_id,
    status: row.status,
    document_type_id: row.document_type_id,
    document_type_name: row.document_type_name
  }));
};

const create = async (service_request_id, document_id) => {
  const result = await query(
    'INSERT INTO service_request_documents (service_request_id, document_id) VALUES (?, ?)',
    [service_request_id, document_id]
  );
  return await findById(result.insertId);
};

const createMany = async (serviceRequestId, documentIds) => {
  if (!Array.isArray(documentIds) || documentIds.length === 0) {
    return [];
  }
  const placeholders = documentIds.map(() => '(?, ?)').join(', ');
  const params = documentIds.flatMap((documentId) => [serviceRequestId, documentId]);
  await query(
    `INSERT INTO service_request_documents (service_request_id, document_id) VALUES ${placeholders}`,
    params
  );
  return await findByServiceRequestId(serviceRequestId);
};

const update = async (id, updates) => {
  const { service_request_id, document_id } = updates;
  const currentResult = await query('SELECT service_request_id, document_id FROM service_request_documents WHERE id = ?', [id]);
  if (currentResult.rowCount === 0) {
    return null;
  }
  const current = currentResult.rows[0];

  const nextServiceRequestId = service_request_id !== undefined ? service_request_id : current.service_request_id;
  const nextDocumentId = document_id !== undefined ? document_id : current.document_id;

  const fields = [];
  const values = [];

  if (service_request_id !== undefined) {
    fields.push('service_request_id = ?');
    values.push(service_request_id);
  }

  if (document_id !== undefined) {
    fields.push('document_id = ?');
    values.push(document_id);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE service_request_documents SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM service_request_documents WHERE id = ?', [id]);
};

const deleteByServiceRequestId = async (serviceRequestId) => {
  await query('DELETE FROM service_request_documents WHERE service_request_id = ?', [serviceRequestId]);
};

const deleteByServiceRequestAndDocument = async (serviceRequestId, documentId) => {
  await query('DELETE FROM service_request_documents WHERE service_request_id = ? AND document_id = ?', [serviceRequestId, documentId]);
};

const checkDuplicate = async (serviceRequestId, documentId, excludeId = null) => {
  let sql = 'SELECT id FROM service_request_documents WHERE service_request_id = ? AND document_id = ?';
  const params = [serviceRequestId, documentId];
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
  findByServiceRequestId,
  findByServiceRequestAndDocument,
  findByServiceRequestIdWithDetails,
  create,
  createMany,
  update,
  deleteById,
  deleteByServiceRequestId,
  deleteByServiceRequestAndDocument,
  checkDuplicate
};

