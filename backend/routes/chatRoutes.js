const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");
const chatAuthMiddleware = require("../middleware/chatAuthMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getConversation,
  getMyConversation,
  markAsRead,
  markTrainerRead,
  uploadChatMedia,
} = require("../controllers/chatController");

// Media upload (image/audio/video)
router.post(
  "/upload",
  chatAuthMiddleware,
  upload.single("file"),
  uploadChatMedia
);

// Trainer loads conversation
router.get(
  "/trainer/:clientId",
  authMiddleware,
  getConversation
);

// Trainer marks client messages as read
router.put(
  "/trainer/read/:clientId",
  authMiddleware,
  markTrainerRead
);

// Client loads own conversation
router.get(
  "/client",
  clientAuthMiddleware,
  getMyConversation
);

// Client marks trainer messages as read
router.put(
  "/read",
  clientAuthMiddleware,
  markAsRead
);

module.exports = router;