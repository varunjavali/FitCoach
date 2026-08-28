const jwt = require("jsonwebtoken");
const Conversation = require("../models/Conversation");

module.exports = (io) => {
  console.log("✅ Socket Module Loaded");

  // Authentication Handshake Middleware for Socket.IO
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) {
        // If authentication token is missing, allow connection in legacy mode with warning
        console.warn("⚠️ Socket connection attempt without JWT token:", socket.id);
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || "fitcoach_secret_key");
      socket.user = decoded;
      console.log("🔐 Authenticated socket connection:", socket.id, "User ID:", decoded.id);
      next();
    } catch (err) {
      console.error("❌ Socket authentication failed:", err.message);
      next(new Error("Authentication error: Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("🟢 Socket Connected:", socket.id);

    socket.onAny((event, ...args) => {
      console.log("📡 Event:", event);
    });

    socket.on("joinConversation", ({ trainerId, clientId }) => {
      const room = `${trainerId}_${clientId}`;
      socket.join(room);
      console.log(`📥 Socket ${socket.id} joined room ${room}`);
    });

    socket.on("sendMessage", async (data) => {
      try {
        const { trainerId, clientId, sender, text, type, mediaUrl } = data;

        let conversation = await Conversation.findOne({
          trainer: trainerId,
          client: clientId,
        });

        if (!conversation) {
          conversation = await Conversation.create({
            trainer: trainerId,
            client: clientId,
            messages: [],
          });
        }

        const message = {
          sender,
          type: type || "text",
          text: text || "",
          mediaUrl: mediaUrl || null,
          isRead: false,
          createdAt: new Date(),
        };

        conversation.messages.push(message);
        await conversation.save();

        io.to(`${trainerId}_${clientId}`).emit("newMessage", message);
        console.log("✅ Message Broadcasted");
      } catch (err) {
        console.error("❌ Socket sendMessage error:", err);
      }
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket Disconnected:", socket.id);
    });
  });
};