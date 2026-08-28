const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
  {
    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true,
      index: true,
    },
    badge: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    durationMonths: {
      type: Number,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    totalFees: {
      type: Number,
      required: true,
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    balanceDue: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        "Active",
        "Expired",
        "Frozen",
        "Cancelled",
      ],
      default: "Active",
      index: true,
    },
    remarks: {
      type: String,
      default: "",
    },

    freezeStartDate: {
      type: Date,
      default: null,
    },

    freezeEndDate: {
      type: Date,
      default: null,
    },

    // =====================================================
    // Renewal
    // =====================================================

    renewedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      default: null,
    },

    renewalDate: {
      type: Date,
      default: null,
    },

    // =====================================================
    // Extra
    // =====================================================

    notes: {
      type: String,
      default: "",
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// =====================================================
// Calculate Balance & Payment Status
// =====================================================

membershipSchema.pre("save", function () {
  this.balanceAmount = Math.max(
    this.totalAmount - this.paidAmount,
    0
  );

  if (this.balanceAmount === 0) {
    this.paymentStatus = "Paid";
  } else if (this.paidAmount > 0) {
    this.paymentStatus = "Partial";
  } else {
    this.paymentStatus = "Pending";
  }
});

// =====================================================
// Remaining Days
// =====================================================

membershipSchema.virtual("remainingDays").get(function () {
  const today = new Date();

  const diff = Math.ceil(
    (this.endDate.getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return diff > 0 ? diff : 0;
});

// =====================================================
// Compound Indexes Only
// =====================================================

// Find active/history memberships of a member
membershipSchema.index({
  member: 1,
  status: 1,
});

// =====================================================
// Export
// =====================================================

module.exports =
  mongoose.models.Membership ||
  mongoose.model("Membership", membershipSchema);