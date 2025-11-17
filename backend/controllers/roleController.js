const RoleModel = require('../models/role.model');
const UserRoleModel = require('../models/userRole.model');
const { ensureRecordExists, ensureUniqueValue } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatRole = (row) => ({
  id: row.id,
  name: row.name,
  created_at: row.created_at
});

const getAllRoles = async (req, res) => {
  try {
    const roles = await RoleModel.findAll();
    return sendSuccess(res, 200, 'Roles retrieved successfully', {
      items: roles.map(formatRole),
      count: roles.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching roles');
  }
};

const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await RoleModel.findById(id);

    if (!role) {
      return sendError(res, 404, 'Role not found', null);
    }

    return sendSuccess(res, 200, 'Role retrieved successfully', formatRole(role));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching role');
  }
};

const createRole = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return sendError(res, 400, 'name is required');
    }

    const isUnique = await ensureUniqueValue('roles', 'name', name);
    if (!isUnique) {
      return sendError(res, 409, 'Role with this name already exists');
    }

    const role = await RoleModel.create(name);
    return sendSuccess(res, 201, 'Role created successfully', formatRole(role));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating role');
  }
};

const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return sendError(res, 400, 'name is required');
    }

    await ensureRecordExists('roles', id, 'Role');

    const isUnique = await ensureUniqueValue('roles', 'name', name, id);
    if (!isUnique) {
      return sendError(res, 409, 'Role with this name already exists');
    }

    const role = await RoleModel.update(id, name);
    return sendSuccess(res, 200, 'Role updated successfully', formatRole(role));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating role');
  }
};

const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('roles', id, 'Role');

    const hasAssignments = await RoleModel.hasUserAssignments(id);
    if (hasAssignments) {
      return sendError(res, 400, 'Cannot delete role with assigned users. Remove assignments first.');
    }

    await RoleModel.deleteById(id);
    return sendSuccess(res, 200, 'Role deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting role');
  }
};

const getRoleMembers = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('roles', id, 'Role');
    const members = await RoleModel.getRoleMembers(id);
    return sendSuccess(res, 200, 'Role members retrieved successfully', {
      items: members,
      count: members.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching role members');
  }
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  getRoleMembers
};
