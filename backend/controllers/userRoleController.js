const UserRoleModel = require('../models/userRole.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const getAllUserRoles = async (req, res) => {
  try {
    const { user_id, role_id } = req.query;
    const userRoles = await UserRoleModel.findAll({ user_id, role_id });
    return sendSuccess(res, 200, 'User roles retrieved successfully', {
      items: userRoles,
      count: userRoles.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching user roles');
  }
};

const getUserRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const userRole = await UserRoleModel.findById(id);

    if (!userRole) {
      return sendError(res, 404, 'User role assignment not found', null);
    }

    return sendSuccess(res, 200, 'User role assignment retrieved successfully', userRole);
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching user role assignment');
  }
};

const createUserRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.body;

    if (!user_id || !role_id) {
      return sendError(res, 400, 'user_id and role_id are required');
    }

    await ensureRecordExists('users', user_id, 'User');
    await ensureRecordExists('roles', role_id, 'Role');

    const existing = await UserRoleModel.findByUserAndRole(user_id, role_id);
    if (existing) {
      return sendError(res, 409, 'User already has this role assigned');
    }

    const userRole = await UserRoleModel.create(user_id, role_id);
    return sendSuccess(res, 201, 'Role assigned to user successfully', userRole);
  } catch (error) {
    return handleControllerError(res, error, 'Error assigning role to user');
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, role_id } = req.body;

    if (!user_id && !role_id) {
      return sendError(res, 400, 'At least one of user_id or role_id is required for update');
    }

    await ensureRecordExists('user_roles', id, 'User role assignment');
    const current = await UserRoleModel.findById(id);

    if (user_id) {
      await ensureRecordExists('users', user_id, 'User');
    }

    if (role_id) {
      await ensureRecordExists('roles', role_id, 'Role');
    }

    const nextUserId = user_id || current.user_id;
    const nextRoleId = role_id || current.role_id;

    const isDuplicate = await UserRoleModel.checkDuplicate(nextUserId, nextRoleId, id);
    if (isDuplicate) {
      return sendError(res, 409, 'Another assignment with the same user and role already exists');
    }

    const userRole = await UserRoleModel.update(id, { user_id, role_id });
    return sendSuccess(res, 200, 'User role assignment updated successfully', userRole);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating user role assignment');
  }
};

const deleteUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('user_roles', id, 'User role assignment');
    await UserRoleModel.deleteById(id);
    return sendSuccess(res, 200, 'User role assignment removed successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting user role assignment');
  }
};

const getRolesForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await ensureRecordExists('users', userId, 'User');
    const roles = await UserRoleModel.findByUserId(userId);
    return sendSuccess(res, 200, 'User roles retrieved successfully', {
      items: roles,
      count: roles.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching user roles');
  }
};

module.exports = {
  getAllUserRoles,
  getUserRoleById,
  createUserRole,
  updateUserRole,
  deleteUserRole,
  getRolesForUser
};
