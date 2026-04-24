const router = require("express").Router();
const campaignController = require("../controllers/campaign.controller");
const { requireAuth, requireRole } = require("../middlewares/auth");

router.use(requireAuth);

router.post("/", requireRole("brand"), campaignController.createCampaign);
router.get("/", campaignController.getCampaigns);
router.patch("/:campaignId/status", requireRole("brand"), campaignController.updateCampaignStatus);
router.post("/auto-transition", requireRole("brand"), campaignController.autoTransitionCampaignStatuses);
router.get("/:campaignId/progress", campaignController.getCampaignProgress);
router.put("/:campaignId/creators/:creatorId/progress", requireRole("brand"), campaignController.upsertCreatorProgress);

module.exports = router;
