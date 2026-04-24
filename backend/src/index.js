const router = require("express").Router();
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const campaignRoutes = require("./routes/campaign.routes");
const messageRoutes = require("./routes/message.routes");
const notificationRoutes = require("./routes/notification.routes");

router.get("/health", (req, res) => {
  res.json({ ok: true, message: "API is working" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/campaigns", campaignRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);

module.exports = router;