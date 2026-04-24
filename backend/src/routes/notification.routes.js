const router = require("express").Router();
const notificationController = require("../controllers/notification.controller");
const { requireAuth } = require("../middlewares/auth");

router.use(requireAuth);
router.get("/users/:userId", notificationController.getNotificationsByUser);
router.patch("/:notificationId/read", notificationController.markNotificationAsRead);

module.exports = router;
