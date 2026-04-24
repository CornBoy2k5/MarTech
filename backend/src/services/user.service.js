const User = require("../models/user.model");

async function createUser(payload) {
  const user = await User.create(payload);
  return user;
}

async function getUsers(role) {
  const filter = role ? { role } : {};
  return User.find(filter).sort({ createdAt: -1 });
}

module.exports = {
  createUser,
  getUsers,
};
