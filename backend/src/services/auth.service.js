const User = require("../models/user.model");
const createHttpError = require("../utils/httpError");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");

function toSafeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function issueTokens(user) {
  return {
    accessToken: signAccessToken({ userId: String(user._id), role: user.role }),
    refreshToken: signRefreshToken({ userId: String(user._id), role: user.role }),
  };
}

async function register(payload) {
  if (!payload?.email || !payload?.password || !payload?.name || !payload?.role) {
    throw createHttpError(400, "name, email, password, role are required");
  }

  const existing = await User.findOne({ email: String(payload.email).toLowerCase() });
  if (existing) {
    throw createHttpError(409, "Email already exists");
  }

  const user = await User.create({
    ...payload,
    email: String(payload.email).toLowerCase(),
  });
  const tokens = issueTokens(user);

  return {
    accessToken: tokens.accessToken,
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: toSafeUser(user),
  };
}

async function login(email, password) {
  if (!email || !password) {
    throw createHttpError(400, "email and password are required");
  }

  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");

  if (!user) {
    throw createHttpError(401, "Invalid email or password");
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    throw createHttpError(401, "Invalid email or password");
  }

  const tokens = issueTokens(user);

  return {
    accessToken: tokens.accessToken,
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: toSafeUser(user),
  };
}

async function refresh(refreshToken) {
  if (!refreshToken) {
    throw createHttpError(401, "Missing refresh token");
  }

  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.userId);
  if (!user) {
    throw createHttpError(401, "Invalid refresh token");
  }

  const tokens = issueTokens(user);
  return {
    accessToken: tokens.accessToken,
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: toSafeUser(user),
  };
}

async function me(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, "User not found");
  }

  return toSafeUser(user);
}

module.exports = {
  register,
  login,
  refresh,
  me,
};
