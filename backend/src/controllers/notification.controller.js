const asyncHandler = require("../middlewares/asyncHandler");
const notificationService = require("../services/notification.service");
const createHttpError = require("../utils/httpError");

const getNotificationsByUser = asyncHandler(async (req, res) => {
  if (String(req.params.userId) !== String(req.user.userId)) {
    throw createHttpError(403, "You can only view your own notifications");
  }

  const notifications = await notificationService.getNotificationsByUser(req.params.userId);
  res.json({ success: true, data: notifications });
});

const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationAsRead(
    req.params.notificationId,
    req.user.userId
  );
  res.json({ success: true, data: notification });
});

module.exports = {
  getNotificationsByUser,
  markNotificationAsRead,
};
