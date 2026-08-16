const mongoose = require("mongoose");

const gymSubscriptionSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },
    status: {
      type: String,
      enum: ["Active", "Pending_Renewal", "Expired", "Suspended", "Canceled"],
      default: "Active",
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    pricePaid: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "yearly", "quarterly"],
      default: "monthly",
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },
    gracePeriodDays: {
      type: Number,
      default: 7,
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Overdue", "Refunded"],
      default: "Paid",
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

module.exports = mongoose.model("GymSubscription", gymSubscriptionSchema);
