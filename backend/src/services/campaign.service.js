const Campaign = require("../models/campaign.model");
const CampaignCreatorProgress = require("../models/campaignCreatorProgress.model");
const User = require("../models/user.model");
const Notification = require("../models/notification.model");
const createHttpError = require("../utils/httpError");

async function createCampaign(payload) {
  const brand = await User.findById(payload.brandId);
  if (!brand || brand.role !== "brand") {
    throw createHttpError(400, "brandId must belong to a brand user");
  }

  if (new Date(payload.endDate) < new Date(payload.startDate)) {
    throw createHttpError(400, "endDate must be greater than startDate");
  }

  return Campaign.create(payload);
}

async function getCampaigns(filters = {}) {
  const query = {};

  if (filters.brandId) {
    query.brandId = filters.brandId;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  return Campaign.find(query).sort({ createdAt: -1 }).populate("brandId", "name email role");
}

async function updateCampaignStatus(campaignId, status, updatedBy) {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw createHttpError(404, "Campaign not found");
  }

  if (String(campaign.brandId) !== String(updatedBy)) {
    throw createHttpError(403, "Only campaign owner can update status");
  }

  campaign.status = status;
  await campaign.save();

  const progressRecords = await CampaignCreatorProgress.find({ campaignId }).select("creatorId");

  if (progressRecords.length > 0) {
    const notifications = progressRecords.map((record) => ({
      userId: record.creatorId,
      campaignId,
      type: "campaign_status",
      content: `Campaign ${campaign.name} status changed to ${status}`,
      metadata: { status, updatedBy },
    }));

    await Notification.insertMany(notifications);
  }

  return campaign;
}

async function upsertCreatorProgress(campaignId, creatorId, progressStatus, note, updatedBy) {
  const [campaign, creator] = await Promise.all([
    Campaign.findById(campaignId),
    User.findById(creatorId),
  ]);

  if (!campaign) {
    throw createHttpError(404, "Campaign not found");
  }

  if (!creator || creator.role !== "creator") {
    throw createHttpError(400, "creatorId must belong to a creator user");
  }

  if (String(campaign.brandId) !== String(updatedBy)) {
    throw createHttpError(403, "Only campaign owner can update creator progress");
  }

  const progress = await CampaignCreatorProgress.findOneAndUpdate(
    { campaignId, creatorId },
    {
      $set: {
        progressStatus,
        note: note || "",
        updatedBy,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  )
    .populate("creatorId", "name email role")
    .populate("campaignId", "name status brandId");

  await Notification.create({
    userId: creatorId,
    campaignId,
    type: "progress_update",
    content: `Your progress in campaign ${campaign.name} is now ${progressStatus}`,
    metadata: { progressStatus, updatedBy },
  });

  return progress;
}

async function getCampaignProgress(campaignId) {
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw createHttpError(404, "Campaign not found");
  }

  return CampaignCreatorProgress.find({ campaignId })
    .populate("creatorId", "name email role")
    .sort({ updatedAt: -1 });
}

async function autoTransitionCampaignStatuses() {
  const now = new Date();

  const [runningResult, completedResult] = await Promise.all([
    Campaign.updateMany(
      {
        status: "pending",
        startDate: { $lte: now },
        endDate: { $gte: now },
      },
      { $set: { status: "running" } }
    ),
    Campaign.updateMany(
      {
        status: { $in: ["pending", "running"] },
        endDate: { $lt: now },
      },
      { $set: { status: "completed" } }
    ),
  ]);

  return {
    movedToRunning: runningResult.modifiedCount,
    movedToCompleted: completedResult.modifiedCount,
  };
}

module.exports = {
  createCampaign,
  getCampaigns,
  updateCampaignStatus,
  upsertCreatorProgress,
  getCampaignProgress,
  autoTransitionCampaignStatuses,
};
