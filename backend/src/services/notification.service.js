import Notification from '../models/notification.model.js';
import { emitToUser } from '../config/socket.js';
import logger from '../utils/logger.js';

export async function createNotification(userId, type, title, message, data = {}) {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      data
    });

    // Real-time delivery via Socket.io
    emitToUser(userId.toString(), 'new_notification', {
      id: notification._id,
      type,
      title,
      message,
      data,
      createdAt: notification.createdAt
    });

    logger.info(`Notification sent to user ${userId}: ${type}`);
    return notification;
  } catch (error) {
    logger.error('Failed to create notification:', error);
  }
}

export async function getUnreadCount(userId) {
  return Notification.countDocuments({ user: userId, isRead: false });
}

export async function markAllRead(userId) {
  await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
}
