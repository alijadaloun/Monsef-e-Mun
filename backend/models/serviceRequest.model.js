const { query } = require('../db/connection');

const formatServiceRequest = (row) => ({
  id: row.id,
  user_id: row.user_id,
  service_type_id: row.service_type_id,
  status: row.status,
  notes: row.notes,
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
  service_type: row.service_type_id
    ? {
        id: row.service_type_id,
        name: row.service_type_name,
        requires_documents: row.service_type_requires_documents === 1 || row.service_type_requires_documents === true
      }
    : null
});

const buildBaseSelect = () => `
  SELECT
    sr.id,
    sr.user_id,
    sr.service_type_id,
    sr.status,
    sr.notes,
    sr.created_at,
    sr.updated_at,
    u.first_name AS user_first_name,
    u.last_name AS user_last_name,
    u.email AS user_email,
    st.name AS service_type_name,
    st.requires_documents AS service_type_requires_documents
  FROM service_requests sr
  LEFT JOIN users u ON u.id = sr.user_id
  LEFT JOIN service_types st ON st.id = sr.service_type_id
`;

const findById = async (id) => {
  let sql = buildBaseSelect();
  sql += ' WHERE sr.id = ? LIMIT 1';
  const result = await query(sql, [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return formatServiceRequest(result.rows[0]);
};

const findAll = async (filters = {}) => {
  const { user_id, service_type_id, status } = filters;
  const filtersList = [];
  const params = [];

  let sql = buildBaseSelect();

  if (user_id) {
    filtersList.push('sr.user_id = ?');
    params.push(user_id);
  }

  if (service_type_id) {
    filtersList.push('sr.service_type_id = ?');
    params.push(service_type_id);
  }

  if (status) {
    filtersList.push('sr.status = ?');
    params.push(status);
  }

  if (filtersList.length > 0) {
    sql += ' WHERE ' + filtersList.join(' AND ');
  }

  sql += ' ORDER BY sr.created_at DESC';

  const result = await query(sql, params);
  return result.rows.map(formatServiceRequest);
};

const create = async (data) => {
  const { id, user_id, service_type_id, status = 'submitted', notes } = data;
  await query(
    `INSERT INTO service_requests (id, user_id, service_type_id, status, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [id, user_id, service_type_id, status, notes || null]
  );
  return await findById(id);
};

const update = async (id, updates) => {
  const { service_type_id, status, notes } = updates;
  const fields = [];
  const values = [];

  if (service_type_id !== undefined) {
    fields.push('service_type_id = ?');
    values.push(service_type_id);
  }

  if (status !== undefined) {
    fields.push('status = ?');
    values.push(status);
  }

  if (notes !== undefined) {
    fields.push('notes = ?');
    values.push(notes || null);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE service_requests SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const updateStatus = async (id, status, notes = null) => {
  const current = await findById(id);
  if (current && notes !== null) {
    await query('UPDATE service_requests SET status = ?, notes = ? WHERE id = ?', [status, notes, id]);
  } else {
    await query('UPDATE service_requests SET status = ? WHERE id = ?', [status, id]);
  }
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM service_requests WHERE id = ?', [id]);
};

module.exports = {
  findById,
  findAll,
  create,
  update,
  updateStatus,
  deleteById
};

