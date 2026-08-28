const mongoose = require("mongoose");

const systemSettingSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["SMTP", "PaymentGateway", "Currency", "Timezone", "Taxes", "Branding", "MaintenanceMode", "Security"],
      required: true,
    },
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SuperAdmin",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SystemSetting", systemSettingSchema);
