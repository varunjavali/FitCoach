const mongoose = require("mongoose");

const licenseSchema = new mongoose.Schema(
  {
    licenseKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    gracePeriodDays: {
      type: Number,
      default: 7,
    },
    status: {
      type: String,
      enum: ["Active", "Grace_Period", "Expired", "Revoked"],
      default: "Active",
    },
    lastValidatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("License", licenseSchema);
