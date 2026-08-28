const Conversation = require("../models/Conversation");

//
// Upload a chat media file (image/audio/video) and return its URL.
// Used by both the trainer and client apps before the message is
// sent over the socket connection.
//
exports.uploadChatMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const url = `/uploads/chat/${req.file.filename}`;

    res.json({
      url,
      mimeType: req.file.mimetype,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

//
// Trainer loads conversation and auto-marks client messages as read
//
exports.getConversation = async (req, res) => {
  try {
    let conversation = await Conversation.findOne({
      trainer: req.trainer._id,
      client: req.params.clientId,
    })
      .populate("trainer", "name email specialization")
      .populate("client", "name email phone");

    if (!conversation) {
      conversation = {
        trainer: req.trainer._id,
        client: req.params.clientId,
        messages: [],
      };
    } else {
      // Mark client messages as read for trainer
      await Conversation.updateOne(
        { trainer: req.trainer._id, client: req.params.clientId },
        { $set: { "messages.$[msg].isRead": true } },
        { arrayFilters: [{ "msg.sender": "client", "msg.isRead": false }] }
      );
    }

    res.json(conversation);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

//
// Client loads own conversation and auto-marks trainer messages as read
//
exports.getMyConversation = async (req, res) => {
  try {
    let conversation = await Conversation.findOne({
      trainer: req.client.trainer,
      client: req.client._id,
    })
      .populate("trainer", "name email specialization")
      .populate("client", "name email phone");

    if (!conversation) {
      conversation = {
        trainer: req.client.trainer,
        client: req.client._id,
        messages: [],
      };
    } else {
      // Mark trainer messages as read for client
      await Conversation.updateOne(
        { trainer: req.client.trainer, client: req.client._id },
        { $set: { "messages.$[msg].isRead": true } },
        { arrayFilters: [{ "msg.sender": "trainer", "msg.isRead": false }] }
      );
    }

    res.json(conversation);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

//
// Mark trainer messages as read
//
exports.markAsRead = async (req, res) => {
  try {

    await Conversation.updateOne(
      {
        trainer: req.client.trainer,
        client: req.client._id,
      },
      {
        $set: {
          "messages.$[msg].isRead": true,
        },
      },
      {
        arrayFilters: [
          {
            "msg.sender": "trainer",
            "msg.isRead": false,
          },
        ],
      }
    );

    res.json({
      message: "Messages marked as read",
    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

//
// Trainer marks client messages as read
//
exports.markTrainerRead = async (req, res) => {
  try {
    await Conversation.updateOne(
      {
        trainer: req.trainer._id,
        client: req.params.clientId,
      },
      {
        $set: {
          "messages.$[msg].isRead": true,
        },
      },
      {
        arrayFilters: [
          {
            "msg.sender": "client",
            "msg.isRead": false,
          },
        ],
      }
    );

    res.json({
      message: "Messages marked as read by trainer",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};