const Campaign = require("../models/campaign.model");
const CampaignCreatorProgress = require("../models/campaignCreatorProgress.model");
const Message = require("../models/message.model");
const Notification = require("../models/notification.model");
const User = require("../models/user.model");
const createHttpError = require("../utils/httpError");

async function ensureParticipants(campaignId, senderId, receiverId) {
  const [campaign, sender, receiver, senderProgress, receiverProgress] = await Promise.all([
    Campaign.findById(campaignId),
    User.findById(senderId),
    User.findById(receiverId),
    CampaignCreatorProgress.findOne({ campaignId, creatorId: senderId }),
    CampaignCreatorProgress.findOne({ campaignId, creatorId: receiverId }),
  ]);

  if (!campaign) {
    throw createHttpError(404, "Campaign not found");
  }

  if (!sender || !receiver) {
    throw createHttpError(404, "Sender or receiver not found");
  }

  const senderInCampaign =
    String(campaign.brandId) === String(senderId) || Boolean(senderProgress);
  const receiverInCampaign =
    String(campaign.brandId) === String(receiverId) || Boolean(receiverProgress);

  if (!senderInCampaign || !receiverInCampaign) {
    throw createHttpError(400, "Both users must belong to the campaign");
  }

  return campaign;
}

async function createMessageAndNotification(payload) {
  const { campaignId, senderId, receiverId, content } = payload;

  await ensureParticipants(campaignId, senderId, receiverId);

  const message = await Message.create({
    campaignId,
    senderId,
    receiverId,
    content,
  });

  const notification = await Notification.create({
    userId: receiverId,
    campaignId,
    type: "message",
    content: `New message from ${senderId}`,
    metadata: {
      senderId,
      messageId: message._id,
    },
  });

  return { message, notification };
}

async function getCampaignMessages(campaignId, limit = 50) {
  return Message.find({ campaignId })
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .populate("senderId", "name email role")
    .populate("receiverId", "name email role");
}

module.exports = {
  createMessageAndNotification,
  getCampaignMessages,
};
