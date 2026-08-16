const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    actorModel: {
      type: String,
      enum: ["SuperAdmin", "User"],
      default: "SuperAdmin",
    },
    actorName: {
      type: String,
      default: "Super Admin",
    },
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
    },
    details: {
      type: String,
      default: "",
    },
    ipAddress: {
      type: String,
      default: "127.0.0.1",
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
