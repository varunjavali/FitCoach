const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    // Plan Information
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // Pricing
    price: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    durationInDays: {
      type: Number,
      required: true,
      default: 30,
    },

    // Trial Plan
    isTrial: {
      type: Boolean,
      default: false,
    },

    // Features Available in this Plan
    features: [
      {
        type: String,
        trim: true,
      },
    ],

    // Optional Storage Limit
    storageLimitGB: {
      type: Number,
      default: 5,
    },

    // API Access
    apiAccess: {
      type: Boolean,
      default: false,
    },

    // White Label
    whiteLabel: {
      type: Boolean,
      default: false,
    },

    // Priority Support
    prioritySupport: {
      type: Boolean,
      default: false,
    },

    code: {
      type: String,
      enum: ["STARTER", "PROFESSIONAL", "ENTERPRISE", "CUSTOM"],
      default: "STARTER",
    },

    maxBranches: {
      type: Number,
      default: 1, // 1 for Starter, 5 for Pro, -1 or 9999 for Unlimited Enterprise
    },

    maxEmployees: {
      type: Number,
      default: 5,
    },

    maxMembers: {
      type: Number,
      default: 100,
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly", "quarterly"],
      default: "monthly",
    },

    backupFrequency: {
      type: String,
      enum: ["daily", "weekly", "monthly"],
      default: "daily",
    },

    // Active Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Created By
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SuperAdmin",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Plan", planSchema);