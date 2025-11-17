const { verifyToken } = require('./auth');
const UserRoleModel = require('../models/userRole.model');
const { sendError } = require('../utils/response');

const requireAuth = verifyToken;

const requireRoles = (...requiredRoles) => async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Authentication required');
    }

    const userRoles = await UserRoleModel.findByUserId(req.user.id);
    const roleNames = userRoles.map(ur => ur.role_name);
    
    const hasRole = requiredRoles.some((role) => roleNames.includes(role));

    if (!hasRole) {
      return sendError(res, 403, 'Insufficient permissions');
    }

    if (!req.user.roles) {
      req.user.roles = roleNames;
    }

    next();
  } catch (error) {
    console.error('Error in requireRoles middleware:', error);
    return sendError(res, 500, 'Authorization error');
  }
};

const requireSelfOrRoles = (paramKey, ...roles) => async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return sendError(res, 401, 'Authentication required');
    }

    const userRoles = await UserRoleModel.findByUserId(req.user.id);
    const roleNames = userRoles.map(ur => ur.role_name);
    const hasAllowedRole = roles.some((role) => roleNames.includes(role));

    if (hasAllowedRole) {
      if (!req.user.roles) {
        req.user.roles = roleNames;
      }
      return next();
    }

    if (req.user.id && req.params[paramKey] && String(req.user.id) === String(req.params[paramKey])) {
      if (!req.user.roles) {
        req.user.roles = roleNames;
      }
      return next();
    }

    return sendError(res, 403, 'Insufficient permissions');
  } catch (error) {
    console.error('Error in requireSelfOrRoles middleware:', error);
    return sendError(res, 500, 'Authorization error');
  }
};

module.exports = {
  requireAuth,
  requireRoles,
  requireSelfOrRoles
};

