const asyncHandler = require("../middlewares/asyncHandler");
const campaignService = require("../services/campaign.service");

const createCampaign = asyncHandler(async (req, res) => {
  const campaign = await campaignService.createCampaign({
    ...req.body,
    brandId: req.user.userId,
  });
  res.status(201).json({ success: true, data: campaign });
});

const getCampaigns = asyncHandler(async (req, res) => {
  const filters = { ...req.query };
  if (req.user.role === "brand") {
    filters.brandId = req.user.userId;
  }

  const campaigns = await campaignService.getCampaigns(filters);
  res.json({ success: true, data: campaigns });
});

const updateCampaignStatus = asyncHandler(async (req, res) => {
  const campaign = await campaignService.updateCampaignStatus(
    req.params.campaignId,
    req.body.status,
    req.user.userId
  );

  const io = req.app.get("io");
  if (io) {
    io.to(`campaign:${campaign._id}`).emit("campaign:status_changed", campaign);
  }

  res.json({ success: true, data: campaign });
});

const upsertCreatorProgress = asyncHandler(async (req, res) => {
  const progress = await campaignService.upsertCreatorProgress(
    req.params.campaignId,
    req.params.creatorId,
    req.body.progressStatus,
    req.body.note,
    req.user.userId
  );

  const io = req.app.get("io");
  if (io) {
    io.to(`campaign:${req.params.campaignId}`).emit("campaign:progress_updated", progress);
  }

  res.json({ success: true, data: progress });
});

const getCampaignProgress = asyncHandler(async (req, res) => {
  const progresses = await campaignService.getCampaignProgress(req.params.campaignId);
  res.json({ success: true, data: progresses });
});

const autoTransitionCampaignStatuses = asyncHandler(async (req, res) => {
  const result = await campaignService.autoTransitionCampaignStatuses();
  res.json({ success: true, data: result });
});

module.exports = {
  createCampaign,
  getCampaigns,
  updateCampaignStatus,
  upsertCreatorProgress,
  getCampaignProgress,
  autoTransitionCampaignStatuses,
};
