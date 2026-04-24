const asyncHandler = require("../middlewares/asyncHandler");
const userService = require("../services/user.service");

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ success: true, data: user });
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.getUsers(req.query.role);
  res.json({ success: true, data: users });
});

module.exports = {
  createUser,
  getUsers,
};
