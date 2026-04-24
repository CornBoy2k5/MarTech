const { Server } = require("socket.io");
const messageService = require("../services/message.service");
const { verifyAccessToken } = require("../utils/jwt");

function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "*",
      methods: ["GET", "POST", "PUT", "PATCH"],
    },
  });

  io.use((socket, next) => {
    try {
      const authHeader = socket.handshake.auth?.token || socket.handshake.headers?.authorization;
      const token = String(authHeader || "").replace(/^Bearer\s+/i, "");

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const payload = verifyAccessToken(token);
      socket.user = {
        userId: payload.userId,
        role: payload.role,
      };

      return next();
    } catch (error) {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user.userId}`);
    socket.emit("auth:ack", { ok: true, userId: socket.user.userId });

    socket.on("campaign:join", ({ campaignId }) => {
      if (!campaignId) {
        return;
      }

      socket.join(`campaign:${campaignId}`);
    });

    socket.on("message:send", async (payload) => {
      try {
        const { message, notification } = await messageService.createMessageAndNotification({
          ...payload,
          senderId: socket.user.userId,
        });

        io.to(`user:${message.receiverId}`).emit("message:new", message);
        io.to(`user:${message.receiverId}`).emit("notification:new", notification);
        io.to(`campaign:${message.campaignId}`).emit("campaign:message", message);

        socket.emit("message:ack", { success: true, messageId: message._id });
      } catch (error) {
        socket.emit("message:error", { success: false, message: error.message });
      }
    });
  });

  return io;
}

module.exports = {
  initializeSocket,
};
