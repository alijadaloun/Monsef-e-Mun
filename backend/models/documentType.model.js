const { query } = require('../db/connection');

const findById = async (id) => {
  const result = await query('SELECT id, name, description, requires_approval FROM document_types WHERE id = ? LIMIT 1', [id]);
  if (result.rowCount === 0) {
    return null;
  }
  return {
    id: result.rows[0].id,
    name: result.rows[0].name,
    description: result.rows[0].description,
    requires_approval: result.rows[0].requires_approval === 1 || result.rows[0].requires_approval === true
  };
};

const findAll = async () => {
  const result = await query('SELECT id, name, description, requires_approval FROM document_types ORDER BY name ASC');
  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    requires_approval: row.requires_approval === 1 || row.requires_approval === true
  }));
};

const findByName = async (name) => {
  const result = await query('SELECT id, name, description, requires_approval FROM document_types WHERE name = ? LIMIT 1', [name]);
  return result.rows[0] || null;
};

const create = async (data) => {
  const { name, description, requires_approval = true } = data;
  const result = await query(
    'INSERT INTO document_types (name, description, requires_approval) VALUES (?, ?, ?)',
    [name, description || null, requires_approval ? 1 : 0]
  );
  return await findById(result.insertId);
};

const update = async (id, updates) => {
  const { name, description, requires_approval } = updates;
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

  if (requires_approval !== undefined) {
    fields.push('requires_approval = ?');
    values.push(requires_approval ? 1 : 0);
  }

  if (fields.length === 0) return await findById(id);

  values.push(id);
  await query(`UPDATE document_types SET ${fields.join(', ')} WHERE id = ?`, values);
  return await findById(id);
};

const deleteById = async (id) => {
  await query('DELETE FROM document_types WHERE id = ?', [id]);
};

const hasDocuments = async (id) => {
  const result = await query('SELECT id FROM documents WHERE document_type_id = ?', [id]);
  return result.rowCount > 0;
};

const toggleApproval = async (id) => {
  const current = await findById(id);
  if (!current) {
    return null;
  }
  const newStatus = !current.requires_approval;
  await query('UPDATE document_types SET requires_approval = ? WHERE id = ?', [newStatus ? 1 : 0, id]);
  return await findById(id);
};

module.exports = {
  findById,
  findAll,
  findByName,
  create,
  update,
  deleteById,
  hasDocuments,
  toggleApproval
};

