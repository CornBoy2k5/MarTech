const User = require("../models/user.model");
const createHttpError = require("../utils/httpError");
const { verifyAccessToken } = require("../utils/jwt");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next(createHttpError(401, "Unauthorized"));
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.userId).select("_id role email name");

    if (!user) {
      return next(createHttpError(401, "Unauthorized"));
    }

    req.user = {
      userId: String(user._id),
      role: user.role,
      email: user.email,
      name: user.name,
    };

    return next();
  } catch (error) {
    return next(createHttpError(401, "Invalid or expired token"));
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(createHttpError(403, "Forbidden"));
    }

    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
};
