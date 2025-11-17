const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, name, description, requires_documents FROM service_types WHERE id = ? LIMIT 1', [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return {
    id: result.rows[0].id,
    name: result.rows[0].name,
    description: result.rows[0].description,
    requires_documents: result.rows[0].requires_documents === 1 || result.rows[0].requires_documents === true
  };
};

const findAll = async () => {
  const result = await query('SELECT id, name, description, requires_documents FROM service_types ORDER BY name ASC');
  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    requires_documents: row.requires_documents === 1 || row.requires_documents === true
  }));
};

const findByName = async (name) => {
  const result = await query('SELECT id, name, description, requires_documents FROM service_types WHERE name = ? LIMIT 1', [name]);
  return result.rows[0] || null;
};

const create = async (data) => {
  const { name, description, requires_documents = true } = data;
  const result = await query(
    'INSERT INTO service_types (name, description, requires_documents) VALUES (?, ?, ?)',
    [name, description || null, requires_documents ? 1 : 0]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { name, description, requires_documents } = updates;
  const fields = [];
  const values = [];

  if (name !== undefined) {
    fields.push('name = ?');
    values.push(name);
  }

  if (description !== undefined) {
    fields.push('description = ?');
    values.push(description || null);
  }

  if (requires_documents !== undefined) {
    fields.push('requires_documents = ?');
    values.push(requires_documents ? 1 : 0);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE service_types SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM service_types WHERE id = ?', [id]);
};

const hasServiceRequests = async (id) => {
  const result = await query('SELECT id FROM service_requests WHERE service_type_id = ?', [id]);
  return result.rowCount > 0;
};

const toggleRequirement = async (id) => {
  const current = await findById(id);
  if (!current) {
    return null;
  }
  const newValue = !current.requires_documents;
  await query('UPDATE service_types SET requires_documents = ? WHERE id = ?', [newValue ? 1 : 0, id]);
  return await findById(id);
};

module.exports = {
  findById,
  findAll,
  findByName,
  create,
  update,
  deleteById,
  hasServiceRequests,
  toggleRequirement
};

