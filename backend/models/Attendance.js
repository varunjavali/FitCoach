const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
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
    // Member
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
    // Attendance
    // =====================================================

    attendanceDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    checkInTime: {
      type: Date,
      required: true,
      default: Date.now,
    },

    checkOutTime: {
      type: Date,
      default: null,
    },

    duration: {
      type: Number,
      default: 0, // Minutes
      min: 0,
    },

    // =====================================================
    // Entry Method
    // =====================================================

    entryMethod: {
      type: String,
      enum: [
        "Manual",
        "QR Code",
        "RFID",
        "Biometric",
      ],
      default: "Manual",
      index: true,
    },

    // =====================================================
    // Status
    // =====================================================

    status: {
      type: String,
      enum: [
        "Checked In",
        "Checked Out",
        "Absent",
      ],
      default: "Checked In",
      index: true,
    },

    // =====================================================
    // Notes
    // =====================================================

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    // =====================================================
    // Extra
    // =====================================================

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
// Calculate Workout Duration
// =====================================================

attendanceSchema.pre("save", function (next) {
  if (this.checkOutTime) {
    const diff =
      this.checkOutTime.getTime() -
      this.checkInTime.getTime();

    this.duration = Math.max(
      Math.round(diff / (1000 * 60)),
      0
    );
  }

  next();
});

// =====================================================
// Virtual
// =====================================================

attendanceSchema.virtual("isCheckedOut").get(function () {
  return !!this.checkOutTime;
});

// =====================================================
// Compound Indexes
// =====================================================

// One attendance per member per day
attendanceSchema.index({
  member: 1,
  attendanceDate: 1,
});

// Daily attendance by branch
attendanceSchema.index({
  branch: 1,
  attendanceDate: 1,
});

// Daily attendance by gym
attendanceSchema.index({
  gym: 1,
  attendanceDate: 1,
});

module.exports = mongoose.model(
  "Attendance",
  attendanceSchema
);