const jwt = require('jsonwebtoken');
const UserRoleModel = require('../models/userRole.model');
const { sendError } = require('../utils/response');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Authentication required. Please provide a valid token.');
    }

    const token = authHeader.substring(7);

    if (!token) {
      return sendError(res, 401, 'Authentication required. Please provide a valid token.');
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set in environment variables');
      return sendError(res, 500, 'Server configuration error');
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: decoded.id };
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Token has expired. Please login again.');
      }
      if (error.name === 'JsonWebTokenError') {
        return sendError(res, 401, 'Invalid token. Please login again.');
      }
      return sendError(res, 401, 'Authentication failed');
    }
  } catch (error) {
    return sendError(res, 500, 'Authentication error');
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Authentication required');
    }

    const userRoles = await UserRoleModel.findByUserId(req.user.id);
    const roleIds = userRoles.map(ur => ur.role_id);

    if (!roleIds || roleIds.length === 0) {
      return sendError(res, 403, 'Insufficient permissions. Admin role required.');
    }

    const isAdmin = roleIds.includes(2);

    if (!isAdmin) {
      return sendError(res, 403, 'Insufficient permissions. Admin role required.');
    }

    req.user.roles = userRoles.map(ur => ({
      id: ur.role_id,
      name: ur.role_name
    }));

    next();
  } catch (error) {
    console.error('Error in requireAdmin middleware:', error);
    return sendError(res, 500, 'Authorization error');
  }
};

const attachUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      if (token && process.env.JWT_SECRET) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          req.user = { id: decoded.id };
          
          const userRoles = await UserRoleModel.findByUserId(decoded.id);
          req.user.roles = userRoles.map(ur => ({
            id: ur.role_id,
            name: ur.role_name
          }));
        } catch (error) {
          req.user = null;
        }
      }
    }

    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

module.exports = {
  verifyToken,
  requireAdmin,
  attachUser
};

