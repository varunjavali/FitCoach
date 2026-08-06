const mongoose = require("mongoose");

const membershipPlanSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },

    planName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    durationInDays: {
      type: Number,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    admissionFee: {
      type: Number,
      default: 0,
    },

    tax: {
      type: Number,
      default: 0,
    },

    discountAllowed: {
      type: Boolean,
      default: true,
    },

    freezeAllowed: {
      type: Boolean,
      default: true,
    },

    maxFreezeDays: {
      type: Number,
      default: 30,
    },

    personalTrainingIncluded: {
      type: Boolean,
      default: false,
    },

    dietConsultationIncluded: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// A gym cannot have two plans with the same name
membershipPlanSchema.index(
  { gym: 1, planName: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "MembershipPlan",
  membershipPlanSchema
);