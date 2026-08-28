const mongoose = require("mongoose");

const DEFAULT_PERMISSIONS = {
  "dashboard.view": true,
  "clients.view": true,
  "clients.create": true,
  "clients.edit": true,
  "clients.delete": true,
  "trainers.view": true,
  "trainers.create": true,
  "trainers.edit": true,
  "trainers.delete": true,
  "payments.view": true,
  "payments.create": true,
  "payments.delete": true,
  "memberships.view": true,
  "memberships.renew": true,
  "staff.view": false,
  "staff.manage": false,
};

const gymStaffSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Owner", "Manager", "Receptionist", "Accountant", "Custom"],
      default: "Custom",
    },
    permissions: {
      type: Object,
      default: DEFAULT_PERMISSIONS,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPrimaryOwner: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

gymStaffSchema.index({ gym: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("GymStaff", gymStaffSchema);
