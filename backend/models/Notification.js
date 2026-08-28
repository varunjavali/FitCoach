const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    targetType: {
      type: String,
      enum: ["Single", "Multiple", "All"],
      default: "All",
    },
    targetGyms: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Gym",
      },
    ],
    channels: [
      {
        type: String,
        enum: ["Email", "SMS", "Push"],
      },
    ],
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SuperAdmin",
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
