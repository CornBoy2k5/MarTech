const router = require("express").Router();
const userController = require("../controllers/user.controller");
const { requireAuth } = require("../middlewares/auth");

router.post("/", userController.createUser);
router.get("/", requireAuth, userController.getUsers);

module.exports = router;
