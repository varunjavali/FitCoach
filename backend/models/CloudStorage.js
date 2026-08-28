const mongoose = require("mongoose");

const cloudBackupSchema = new mongoose.Schema(
  {
    backupId: {
      type: String,
      required: true,
      unique: true,
    },
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    backupType: {
      type: String,
      enum: ["Automatic", "Manual", "Pre-Upgrade"],
      default: "Automatic",
    },
    status: {
      type: String,
      enum: ["Completed", "In_Progress", "Failed"],
      default: "Completed",
    },
    storageLocation: {
      type: String,
      default: "AWS S3 / Cloud Storage",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SuperAdmin",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CloudBackup", cloudBackupSchema);
