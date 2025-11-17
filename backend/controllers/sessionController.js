const SessionModel = require('../models/session.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatSession = (row) => ({
  id: row.id,
  user_id: row.user_id,
  refresh_token: row.refresh_token,
  created_at: row.created_at,
  expires_at: row.expires_at
});

const getAllSessions = async (req, res) => {
  try {
    const { user_id } = req.query;
    const sessions = await SessionModel.findAll({ user_id });
    return sendSuccess(res, 200, 'Sessions retrieved successfully', {
      items: sessions.map(formatSession),
      count: sessions.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching sessions');
  }
};

const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await SessionModel.findById(id);

    if (!session) {
      return sendError(res, 404, 'Session not found', null);
    }

    return sendSuccess(res, 200, 'Session retrieved successfully', formatSession(session));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching session');
  }
};

const createSession = async (req, res) => {
  try {
    const { user_id, refresh_token, expires_at } = req.body;

    if (!user_id || !refresh_token || !expires_at) {
      return sendError(res, 400, 'user_id, refresh_token, and expires_at are required');
    }

    await ensureRecordExists('users', user_id, 'User');

    const session = await SessionModel.create({ user_id, refresh_token, expires_at });
    return sendSuccess(res, 201, 'Session created successfully', formatSession(session));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating session');
  }
};

const updateSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { refresh_token, expires_at } = req.body;

    if (refresh_token === undefined && expires_at === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    await ensureRecordExists('sessions', id, 'Session');

    const session = await SessionModel.update(id, { refresh_token, expires_at });
    return sendSuccess(res, 200, 'Session updated successfully', formatSession(session));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating session');
  }
};

const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('sessions', id, 'Session');
    await SessionModel.deleteById(id);
    return sendSuccess(res, 200, 'Session revoked successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting session');
  }
};

const revokeSessionByToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return sendError(res, 400, 'refresh_token is required');
    }

    const session = await SessionModel.findByRefreshToken(refresh_token);
    if (!session) {
      return sendError(res, 404, 'Session not found', null);
    }

    await SessionModel.deleteByRefreshToken(refresh_token);
    return sendSuccess(res, 200, 'Session revoked successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error revoking session');
  }
};

module.exports = {
  getAllSessions,
  getSessionById,
  createSession,
  updateSession,
  deleteSession,
  revokeSessionByToken
};
