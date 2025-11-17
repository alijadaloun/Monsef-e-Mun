const NotificationModel = require('../models/notification.model');
const { ensureRecordExists } = require('../utils/dbValidators');
const { sendSuccess, sendError, handleControllerError } = require('../utils/response');

const formatNotification = (row) => ({
  id: row.id,
  user_id: row.user_id,
  title: row.title,
  message: row.message,
  is_read: row.is_read,
  created_at: row.created_at
});

const getAllNotifications = async (req, res) => {
  try {
    const { user_id, is_read } = req.query;
    const notifications = await NotificationModel.findAll({ user_id, is_read });
    return sendSuccess(res, 200, 'Notifications retrieved successfully', {
      items: notifications.map(formatNotification),
      count: notifications.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching notifications');
  }
};

const getNotificationsForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await ensureRecordExists('users', userId, 'User');
    const notifications = await NotificationModel.findByUserId(userId);
    return sendSuccess(res, 200, 'Notifications retrieved successfully', {
      items: notifications.map(formatNotification),
      count: notifications.length
    });
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching notifications for user');
  }
};

const getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await NotificationModel.findById(id);

    if (!notification) {
      return sendError(res, 404, 'Notification not found', null);
    }

    return sendSuccess(res, 200, 'Notification retrieved successfully', formatNotification(notification));
  } catch (error) {
    return handleControllerError(res, error, 'Error fetching notification');
  }
};

const createNotification = async (req, res) => {
  try {
    const { user_id, title, message, is_read = false } = req.body;

    if (!user_id || !title || !message) {
      return sendError(res, 400, 'user_id, title, and message are required');
    }

    await ensureRecordExists('users', user_id, 'User');

    const notification = await NotificationModel.create({ user_id, title, message, is_read });
    return sendSuccess(res, 201, 'Notification created successfully', formatNotification(notification));
  } catch (error) {
    return handleControllerError(res, error, 'Error creating notification');
  }
};

const updateNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, is_read } = req.body;

    if (title === undefined && message === undefined && is_read === undefined) {
      return sendError(res, 400, 'No fields provided to update');
    }

    await ensureRecordExists('notifications', id, 'Notification');

    const notification = await NotificationModel.update(id, { title, message, is_read });
    return sendSuccess(res, 200, 'Notification updated successfully', formatNotification(notification));
  } catch (error) {
    return handleControllerError(res, error, 'Error updating notification');
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureRecordExists('notifications', id, 'Notification');
    await NotificationModel.deleteById(id);
    return sendSuccess(res, 200, 'Notification deleted successfully', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error deleting notification');
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await NotificationModel.findById(id);

    if (!notification) {
      return sendError(res, 404, 'Notification not found', null);
    }

    if (!req.user) {
      return sendError(res, 401, 'Authentication required');
    }

    const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];
    const isAdmin = userRoles.includes('admin');
    const isOwner = req.user.id && String(req.user.id) === String(notification.user_id);

    if (!isAdmin && !isOwner) {
      return sendError(res, 403, 'Insufficient permissions');
    }

    const updated = await NotificationModel.markAsRead(id);
    return sendSuccess(res, 200, 'Notification marked as read', formatNotification(updated));
  } catch (error) {
    return handleControllerError(res, error, 'Error marking notification as read');
  }
};

const markAllNotificationsAsRead = async (req, res) => {
  try {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required');
    }

    const { user_id } = req.body;
    const targetUserId = user_id || req.user.id;

    const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];
    const isAdmin = userRoles.includes('admin');

    if (!isAdmin && String(targetUserId) !== String(req.user.id)) {
      return sendError(res, 403, 'Insufficient permissions');
    }

    await ensureRecordExists('users', targetUserId, 'User');
    await NotificationModel.markAllAsReadForUser(targetUserId);
    return sendSuccess(res, 200, 'All notifications marked as read', null);
  } catch (error) {
    return handleControllerError(res, error, 'Error marking notifications as read');
  }
};

module.exports = {
  getAllNotifications,
  getNotificationsForUser,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
