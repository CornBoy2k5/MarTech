const Notification = require("../models/notification.model");
const createHttpError = require("../utils/httpError");

async function getNotificationsByUser(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 });
}

async function markNotificationAsRead(notificationId, actorUserId) {
  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw createHttpError(404, "Notification not found");
  }

  if (actorUserId && String(notification.userId) !== String(actorUserId)) {
    throw createHttpError(403, "Forbidden");
  }

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  return notification;
}

module.exports = {
  getNotificationsByUser,
  markNotificationAsRead,
};
