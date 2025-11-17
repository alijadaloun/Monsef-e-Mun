const { query } = require('../db/connection');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatActivityLog = (row) => ({
  id: row.id,
  user_id: row.user_id,
  action: row.action,
  ip_address: row.ip_address,
  metadata: row.metadata ? JSON.parse(row.metadata) : null,
  created_at: row.created_at
});
const createActivityLog = async (req, res) => {
  try {
    const { user_id, action, ip_address, metadata } = req.body;
    const result = await query('INSERT INTO activity_logs (user_id, action, ip_address, metadata) VALUES (?, ?, ?, ?) RETURNING *', [user_id, action, ip_address, metadata]);
    return sendSuccess(res, 201, 'Activity log created successfully', formatActivityLog(result.rows[0]));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating activity log');
  }
};
const getAllActivityLogs = async (req, res) => {
  try {
    const { user_id } = req.query;
    const params = [];
    let sql = 'SELECT id, user_id, action, ip_address, metadata, created_at FROM activity_logs';

    if (user_id) {
      sql += ' WHERE user_id = ?';
      params.push(user_id);
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    return sendSuccess(res, 200, 'Activity logs retrieved successfully', {
      items: result.rows.map(formatActivityLog),
      count: result.rowCount
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching activity logs');
  }
};

const getActivityLogById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('SELECT id, user_id, action, ip_address, metadata, created_at FROM activity_logs WHERE id = ? LIMIT 1', [id]);

    if (result.rowCount === 0) {
      return sendError(res, 404, 'Activity log not found', null);
    }

    return sendSuccess(res, 200, 'Activity log retrieved successfully', formatActivityLog(result.rows[0]));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching activity log');
  }
};

const getActivityLogsForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await ensureRecordExists('users', userId, 'User');

    const result = await query(
      'SELECT id, user_id, action, ip_address, metadata, created_at FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return sendSuccess(res, 200, 'Activity logs retrieved successfully', {
      items: result.rows.map(formatActivityLog),
      count: result.rowCount
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching activity logs for user');
  }
};
const updateActivityLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, action, ip_address, metadata } = req.body;
    const result = await query('UPDATE activity_logs SET user_id = ?, action = ?, ip_address = ?, metadata = ? WHERE id = ? RETURNING *', [user_id, action, ip_address, metadata, id]);
    return sendSuccess(res, 200, 'Activity log updated successfully', formatActivityLog(result.rows[0]));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating activity log');
  }
};
const deleteActivityLog = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM activity_logs WHERE id = ? RETURNING *', [id]);
    return sendSuccess(res, 200, 'Activity log deleted successfully', formatActivityLog(result.rows[0]));
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting activity log');
  }
};
module.exports = {
  getAllActivityLogs,
  getActivityLogById,
  getActivityLogsForUser,
  createActivityLog,
  updateActivityLog,
  deleteActivityLog
};
