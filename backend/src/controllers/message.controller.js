const asyncHandler = require("../middlewares/asyncHandler");
const messageService = require("../services/message.service");
const createHttpError = require("../utils/httpError");

const createMessage = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    senderId: req.user.userId,
  };

  const { message, notification } = await messageService.createMessageAndNotification(payload);

  const io = req.app.get("io");
  if (io) {
    io.to(`user:${message.receiverId}`).emit("message:new", message);
    io.to(`user:${message.receiverId}`).emit("notification:new", notification);
    io.to(`campaign:${message.campaignId}`).emit("campaign:message", message);
  }

  res.status(201).json({ success: true, data: { message, notification } });
});

const getCampaignMessages = asyncHandler(async (req, res) => {
  if (!req.params.campaignId) {
    throw createHttpError(400, "campaignId is required");
  }

  const messages = await messageService.getCampaignMessages(
    req.params.campaignId,
    req.query.limit
  );

  res.json({ success: true, data: messages });
});

module.exports = {
  createMessage,
  getCampaignMessages,
};
