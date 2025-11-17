const { v4: uuidv4 } = require('uuid');
const UserModel = require('../models/user.model');
const RoleModel = require('../models/role.model');
const UserRoleModel = require('../models/userRole.model');
const { ensureRecordExists, ensureUniqueValue } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');
const bcrypt = require('bcrypt');

const normalizeRoleIds = (roleIds) => {
  if (!Array.isArray(roleIds)) {
    return [];
  }
  return roleIds
    .map((roleId) => parseInt(roleId, 10))
    .filter((roleId) => Number.isInteger(roleId) && roleId > 0);
};

const assertRoleIdsExist = async (roleIds) => {
  if (!Array.isArray(roleIds) || roleIds.length === 0) {
    return;
  }

  const roles = await RoleModel.findAll();
  const foundIds = roles.map((role) => role.id);
  const missing = roleIds.filter((roleId) => !foundIds.includes(roleId));

  if (missing.length > 0) {
    const error = new Error(`Invalid role IDs: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, is_active, name } = req.query;
    const users = await UserModel.findAll({ role, is_active, name });
    return sendSuccess(res, 200, 'Users retrieved successfully', users);
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching users');
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await UserModel.findById(id);

    if (!user) {
      return sendError(res, 404, 'User not found', null);
    }

    return sendSuccess(res, 200, 'User retrieved successfully', user);
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching user');
  }
};

const createUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      password_hash,
      roles = [],
      is_active = true,
      is_email_verified = false
    } = req.body;
    const hashedPassword = await bcrypt.hash(password_hash, 10);
    console.log(hashedPassword+'------------------------------------>', hashedPassword);
    if (!first_name || !last_name || !email || !password_hash) {
      return sendError(res, 400, 'first_name, last_name, email, and password_hash are required', null);
    }

    const isEmailAvailable = await ensureUniqueValue('users', 'email', email);
    if (!isEmailAvailable) {
      return sendError(res, 409, 'Email already exists', null);
    }

    if (phone) {
      const isPhoneAvailable = await ensureUniqueValue('users', 'phone', phone);
      if (!isPhoneAvailable) {
        return sendError(res, 409, 'Phone already exists', null);
      }
    }

    const userId = uuidv4();
    const userData = {
      id: userId,
      first_name,
      last_name,
      email,
      phone,
      password_hash: hashedPassword,
      is_active,
      is_email_verified
    };

    await UserModel.create(userData);

    let assignedRoles = normalizeRoleIds(roles);

    if (!assignedRoles || assignedRoles.length === 0) {
      const defaultRole = await RoleModel.findByName('citizen');
      if (defaultRole) {
        assignedRoles = [defaultRole.id];
      }
    }

    if (assignedRoles && assignedRoles.length > 0) {
      await assertRoleIdsExist(assignedRoles);
      await UserRoleModel.createMany(userId, assignedRoles);
    }

    const createdUser = await UserModel.findById(userId);
    return sendSuccess(res, 201, 'User created successfully', createdUser);
  } catch (error) {
    return handleControllerError(res, error, 'Error creating user');
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      password_hash,
      is_active,
      is_email_verified,
      roles
    } = req.body;

    await ensureRecordExists('users', id, 'User');

    if (
      first_name === undefined &&
      last_name === undefined &&
      email === undefined &&
      phone === undefined &&
      password_hash === undefined &&
      is_active === undefined &&
      is_email_verified === undefined &&
      roles === undefined
    ) {
      return sendError(res, 400, 'No fields provided to update', null);
    }

    if (email !== undefined) {
      const isEmailAvailable = await ensureUniqueValue('users', 'email', email, id);
      if (!isEmailAvailable) {
        return sendError(res, 409, 'Email already exists', null);
      }
    }

    if (phone !== undefined && phone !== null && phone !== '') {
      const isPhoneAvailable = await ensureUniqueValue('users', 'phone', phone, id);
      if (!isPhoneAvailable) {
        return sendError(res, 409, 'Phone already exists', null);
      }
    }

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (password_hash !== undefined) updateData.password_hash = password_hash;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (is_email_verified !== undefined) updateData.is_email_verified = is_email_verified;

    if (Object.keys(updateData).length > 0) {
      await UserModel.update(id, updateData);
    }

    if (roles !== undefined) {
      const normalizedRoles = normalizeRoleIds(roles);
      await UserRoleModel.deleteByUserId(id);

      if (Array.isArray(normalizedRoles) && normalizedRoles.length > 0) {
        await assertRoleIdsExist(normalizedRoles);
        await UserRoleModel.createMany(id, normalizedRoles);
      }
    }

    const updatedUser = await UserModel.findById(id);
    return sendSuccess(res, 200, 'User updated successfully', updatedUser);
  } catch (error) {
    return handleControllerError(res, error, 'Error updating user');
  }
};

const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('users', id, 'User');
    const user = await UserModel.deactivate(id);
    return sendSuccess(res, 200, 'User deactivated successfully', user);
  } catch (error) {
    return handleControllerError(res, error, 'Error deactivating user');
  }
};

const reactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('users', id, 'User');
    const user = await UserModel.reactivate(id);
    return sendSuccess(res, 200, 'User reactivated successfully', user);
  } catch (error) {
    return handleControllerError(res, error, 'Error reactivating user');
  }
};

const verifyUserEmail = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('users', id, 'User');
    const user = await UserModel.verifyEmail(id);
    return sendSuccess(res, 200, 'User email marked as verified', user);
  } catch (error) {
    return handleControllerError(res, error, 'Error verifying user email');
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deactivateUser,
  reactivateUser,
  verifyUserEmail
};
