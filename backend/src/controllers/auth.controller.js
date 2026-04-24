const asyncHandler = require("../middlewares/asyncHandler");
const authService = require("../services/auth.service");

function setRefreshCookie(res, refreshToken) {
  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  setRefreshCookie(res, result.refreshToken);
  delete result.refreshToken;
  res.status(201).json({ success: true, data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  setRefreshCookie(res, result.refreshToken);
  delete result.refreshToken;
  res.json({ success: true, data: result });
});

const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.cookies.refresh_token);
  setRefreshCookie(res, result.refreshToken);
  delete result.refreshToken;
  res.json({ success: true, data: result });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
  });

  res.json({ success: true, message: "Logged out" });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.me(req.user.userId);
  res.json({ success: true, data: user });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
