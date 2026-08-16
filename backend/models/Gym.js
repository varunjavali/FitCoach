const mongoose = require("mongoose");

const gymSchema = new mongoose.Schema(
  {
    gymCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    gymName: {
      type: String,
      required: true,
      trim: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    address: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    country: {
      type: String,
      default: "India",
    },

    logo: {
      type: String,
      default: "",
    },

    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
    },

    subscriptionStart: {
      type: Date,
    },

    subscriptionEnd: {
      type: Date,
    },

    status: {
      type: String,
      enum: [
        "Trial",
        "Active",
        "Pending",
        "Expired",
        "Suspended",
        "Deactivated",
      ],
      default: "Trial",
    },

    totalBranches: {
      type: Number,
      default: 1,
    },

    totalMembers: {
      type: Number,
      default: 0,
    },

    totalTrainers: {
      type: Number,
      default: 0,
    },

    assignedAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    lastLoginAt: {
      type: Date,
    },

    storageUsageBytes: {
      type: Number,
      default: 0,
    },

    storageLimitBytes: {
      type: Number,
      default: 5 * 1024 * 1024 * 1024, // Default 5GB
    },

    licenseKey: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SuperAdmin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Gym", gymSchema);