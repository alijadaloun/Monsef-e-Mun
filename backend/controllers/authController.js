const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const UserModel = require('../models/user.model');
const RoleModel = require('../models/role.model');
const UserRoleModel = require('../models/userRole.model');
const { ensureUniqueValue } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required');
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      return sendError(res, 401, 'Invalid credentials');
    }

    if (!user.is_active) {
      return sendError(res, 403, 'Account is deactivated. Please contact support.');
    }

    if (!user.password_hash) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return sendError(res, 401, 'Invalid credentials');
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set in environment variables');
      return sendError(res, 500, 'Server configuration error');
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userRoles = await UserRoleModel.findByUserId(user.id);
    const roles = userRoles.map(ur => ur.role_name);

    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        roles
      }
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error during login');
  }
};

const register = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      password
    } = req.body;

    if (!first_name || !last_name || !email || !password) {
      return sendError(res, 400, 'first_name, last_name, email, and password are required');
    }

    const isEmailAvailable = await ensureUniqueValue('users', 'email', email);
    if (!isEmailAvailable) {
      return sendError(res, 409, 'Email already exists');
    }

    if (phone) {
      const isPhoneAvailable = await ensureUniqueValue('users', 'phone', phone);
      if (!isPhoneAvailable) {
        return sendError(res, 409, 'Phone already exists');
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    const userData = {
      id: userId,
      first_name,
      last_name,
      email,
      phone: phone || null,
      password_hash: passwordHash,
      is_active: true,
      is_email_verified: false
    };

    await UserModel.create(userData);

    const defaultRole = await RoleModel.findByName('citizen');
    if (defaultRole) {
      await UserRoleModel.create(userId, defaultRole.id);
    }

    const user = await UserModel.findById(userId);
    const userRoles = await UserRoleModel.findByUserId(userId);
    const roles = userRoles.map(ur => ur.role_name);

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set in environment variables');
      return sendError(res, 500, 'Server configuration error');
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return sendSuccess(res, 201, 'User registered successfully', {
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        roles
      }
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error during registration');
  }
};

const verifyTokenController = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Authentication required');
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    if (!user.is_active) {
      return sendError(res, 403, 'Account is deactivated');
    }

    const userRoles = await UserRoleModel.findByUserId(user.id);
    const roles = userRoles.map(ur => ur.role_name);

    return sendSuccess(res, 200, 'Token is valid', {
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        roles
      }
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error verifying token');
  }
};

module.exports = {
  login,
  register,
  verifyTokenController
};

