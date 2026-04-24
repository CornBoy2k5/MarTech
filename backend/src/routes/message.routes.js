const router = require("express").Router();
const messageController = require("../controllers/message.controller");
const { requireAuth } = require("../middlewares/auth");

router.use(requireAuth);
router.post("/", messageController.createMessage);
router.get("/campaign/:campaignId", messageController.getCampaignMessages);

module.exports = router;
