const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    // =====================================================
    // Organization
    // =====================================================

    gym: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
      index: true,
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    // =====================================================
    // Member & Membership
    // =====================================================

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    membership: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
      index: true,
    },

    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // =====================================================
    // Payment Details
    // =====================================================

    paymentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    invoiceNumber: {
      type: String,
      default: "",
      trim: true,
    },

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    // =====================================================
    // Amount
    // =====================================================

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPaid: {
      type: Number,
      required: true,
      min: 0,
    },

    // =====================================================
    // Payment Method
    // =====================================================

    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "UPI",
        "Card",
        "Bank Transfer",
        "Cheque",
      ],
      required: true,
      default: "Cash",
      index: true,
    },

    // =====================================================
    // Payment Type
    // =====================================================

    paymentType: {
      type: String,
      enum: [
        "Admission Fee",
        "Membership Fee",
        "Renewal",
        "Personal Training",
        "Locker",
        "Merchandise",
        "Other",
      ],
      default: "Membership Fee",
      index: true,
    },

    // =====================================================
    // Transaction
    // =====================================================

    transactionId: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Success",
        "Failed",
        "Refunded",
      ],
      default: "Success",
      index: true,
    },

    // =====================================================
    // Extra
    // =====================================================

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

// =====================================================
// Calculate Total Paid
// =====================================================

paymentSchema.pre("save", function (next) {
  this.totalPaid =
    this.amount +
    this.tax -
    this.discount;

  if (this.totalPaid < 0) {
    this.totalPaid = 0;
  }

  next();
});

// =====================================================
// Useful Compound Indexes
// =====================================================

// Payment history of a member
paymentSchema.index({
  member: 1,
  paymentDate: -1,
});

// Membership payment history
paymentSchema.index({
  membership: 1,
  paymentDate: -1,
});

// Branch payment reports
paymentSchema.index({
  branch: 1,
  paymentDate: -1,
});

module.exports = mongoose.model(
  "Payment",
  paymentSchema
);