const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema(
  {
    // =====================================================
    // Branch Information
    // =====================================================

    branchCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    branchName: {
      type: String,
      required: true,
      trim: true,
    },

    // =====================================================
    // Organization
    // =====================================================

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },

    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // =====================================================
    // Contact
    // =====================================================

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    alternatePhone: {
      type: String,
      trim: true,
      default: "",
    },

    // =====================================================
    // Address
    // =====================================================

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

    pincode: {
      type: String,
      default: "",
    },

    // =====================================================
    // Geo Location
    // =====================================================

    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },

    // =====================================================
    // Working Hours
    // =====================================================

    openingTime: {
      type: String,
      default: "06:00 AM",
    },

    closingTime: {
      type: String,
      default: "10:00 PM",
    },

    // =====================================================
    // Image
    // =====================================================

    image: {
      type: String,
      default: "",
    },

    // =====================================================
    // Status
    // =====================================================

    status: {
      type: String,
      enum: [
        "Active",
        "Inactive",
        "Closed",
      ],
      default: "Active",
    },

    // =====================================================
    // Audit
    // =====================================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================================
// Indexes
// =====================================================

branchSchema.index({
  gym: 1,
});

branchSchema.index({
  manager: 1,
});

branchSchema.index({
  status: 1,
});

branchSchema.index({
  isDeleted: 1,
});

module.exports = mongoose.model(
  "Branch",
  branchSchema
);