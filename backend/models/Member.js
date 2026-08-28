const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const memberSchema = new mongoose.Schema(
    {
        // =========================
        // Member ID
        // =========================
        memberCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        // =========================
        // Personal Information
        // =========================
        firstName: {
            type: String,
            required: true,
            trim: true,
        },

        lastName: {
            type: String,
            default: "",
            trim: true,
        },

        fullName: {
            type: String,
            trim: true,
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            default: "Male",
        },

        dateOfBirth: {
            type: Date,
        },

        age: {
            type: Number,
            default: 0,
        },

        profileImage: {
            type: String,
            default: "",
        },

        // =========================
        // Contact Information
        // =========================
        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        alternatePhone: {
            type: String,
            default: "",
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            unique: true,
            sparse: true,
        },

        password: {
            type: String,
            required: true,
        },

        isFirstLogin: {
            type: Boolean,
            default: true,
        },

        lastLogin: {
            type: Date,
        },

        // =========================
        // Address
        // =========================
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
        lastVisit: {
            type: Date,
            default: null,
        },
        totalVisits: {
            type: Number,
            default: 0,
        },

        // =========================
        // Emergency Contact
        // =========================
        emergencyContactName: {
            type: String,
            default: "",
        },

        emergencyContactPhone: {
            type: String,
            default: "",
        },

        emergencyRelationship: {
            type: String,
            default: "",
        },

        // =========================
        // Bank Details
        // =========================
        bankDetails: {
            bankName: { type: String, default: "" },
            accountNumber: { type: String, default: "" },
            ifscCode: { type: String, default: "" },
            accountHolderName: { type: String, default: "" },
        },

        // =========================
        // Organization
        // =========================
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

        assignedTrainer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true,
        },

        // =========================
        // Membership
        // =========================
        currentMembership: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Membership",
            default: null,
        },

        // =========================
        // Physical Details
        // =========================
        height: {
            type: Number,
            default: 0,
        },

        weight: {
            type: Number,
            default: 0,
        },

        bmi: {
            type: Number,
            default: 0,
        },

        bloodGroup: {
            type: String,
            default: "",
        },

        medicalNotes: {
            type: String,
            default: "",
        },

        allergies: {
            type: String,
            default: "",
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

        fitnessGoal: {
            type: String,
            enum: [
                "Weight Loss",
                "Weight Gain",
                "Muscle Building",
                "General Fitness",
                "Bodybuilding",
                "Strength",
                "Other",
            ],
            default: "General Fitness",
        },
        // =========================
        // QR Check-In
        // =========================
        qrCode: {
            type: String,
            default: "",
        },

        // =========================
        // Member Status
        // =========================
        status: {
            type: String,
            enum: [
                "Active",
                "Inactive",
                "Expired",
                "Suspended",
                "Freeze",
            ],
            default: "Active",
            index: true,
        },

        joiningDate: {
            type: Date,
            default: Date.now,
        },

        notes: {
            type: String,
            default: "",
        },

        // =========================
        // Audit
        // =========================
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

// =========================
// Generate Full Name
// =========================
memberSchema.pre("save", function () {
    this.fullName = `${this.firstName} ${this.lastName}`.trim();

    // Auto Calculate Age
    if (this.dateOfBirth) {
        const today = new Date();
        let age = today.getFullYear() - this.dateOfBirth.getFullYear();

        const month = today.getMonth() - this.dateOfBirth.getMonth();

        if (
            month < 0 ||
            (month === 0 &&
                today.getDate() < this.dateOfBirth.getDate())
        ) {
            age--;
        }

        this.age = age;
    }

    // Auto Calculate BMI
    if (this.height > 0 && this.weight > 0) {
        const heightInMeter = this.height / 100;

        this.bmi = Number(
            (this.weight / (heightInMeter * heightInMeter)).toFixed(2)
        );
    }
});

// =========================
// Hash Password
// =========================
memberSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(this.password, salt);
});

// =========================
// Compare Password
// =========================
memberSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// =========================
// Indexes
// =========================
//   memberSchema.index({ gym: 1 });
//   memberSchema.index({ branch: 1 });
//   memberSchema.index({ trainer: 1 });
//   memberSchema.index({ status: 1 });

// =========================
// Export Model
// =========================
module.exports = mongoose.model("Member", memberSchema);