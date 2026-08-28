const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");

/**
 * Simple email validation
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Generate secure temporary password
 * Requirements: 16+ chars, mixed case, numbers, symbols
 */
exports.generateSecureCredentials = () => {
    const randomBytes = crypto.randomBytes(12).toString("hex"); // 24 chars
    const symbols = "!@#$%^&*";
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    const tempPassword = randomBytes + "Aa1" + randomSymbol;

    return {
        tempPassword,
        isTemporary: true,
        expiresIn: "24 hours",
        mustChangePassword: true,
    };
};

/**
 * Generate one-time activation token
 */
exports.generateActivationToken = () => {
    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const expiryTime = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    return {
        token, // Send to user
        hashedToken, // Store in DB
        expiryTime,
    };
};

/**
 * Validate gym onboarding data
 */
exports.validateGymOnboardingData = (data) => {
    const errors = {};

    // Validate gym data
    if (!data.gym) {
        return {
            isValid: false,
            errors: { gym: "Gym data is required" },
        };
    }

    if (!data.gym.name || data.gym.name.trim() === "") {
        errors["gym.name"] = "Gym name is required";
    }

    if (!data.gym.email || data.gym.email.trim() === "") {
        errors["gym.email"] = "Gym email is required";
    } else if (!isValidEmail(data.gym.email)) {
        errors["gym.email"] = "Gym email must be valid";
    }

    if (!data.gym.phone || data.gym.phone.trim() === "") {
        errors["gym.phone"] = "Gym phone is required";
    }

    // Validate admin data
    if (!data.admin) {
        return {
            isValid: false,
            errors: { admin: "Admin data is required" },
        };
    }

    if (!data.admin.name || data.admin.name.trim() === "") {
        errors["admin.name"] = "Admin name is required";
    }

    if (!data.admin.email || data.admin.email.trim() === "") {
        errors["admin.email"] = "Admin email is required";
    } else if (!isValidEmail(data.admin.email)) {
        errors["admin.email"] = "Admin email must be valid";
    }

    if (!data.admin.phone || data.admin.phone.trim() === "") {
        errors["admin.phone"] = "Admin phone is required";
    }

    // Validate subscription data
    if (!data.subscription) {
        data.subscription = {};
    }

    if (!data.subscription.plan) {
        errors["subscription.plan"] = "Subscription plan is required";
    } else if (!["Basic", "Pro", "Enterprise"].includes(data.subscription.plan)) {
        errors["subscription.plan"] = "Plan must be one of: Basic, Pro, Enterprise";
    }

    if (!data.subscription.status) {
        data.subscription.status = "Trial"; // Default to Trial
    } else if (!["Active", "Trial", "Expired", "Cancelled"].includes(data.subscription.status)) {
        errors["subscription.status"] = "Status must be one of: Active, Trial, Expired, Cancelled";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: errors.length === 0 ? null : errors,
    };
};

/**
 * Check for duplicate emails
 */
exports.checkEmailUniqueness = async (gymEmail, adminEmail) => {
    const errors = {};

    // Check if gym email is already registered
    const existingGym = await Gym.findOne({ email: gymEmail.toLowerCase() });
    if (existingGym) {
        errors["gym.email"] = "This email is already registered as a gym";
    }

    // Check if admin email is already registered in any collection
    const existingAdminGym = await Gym.findOne({ email: adminEmail.toLowerCase() });
    if (existingAdminGym) {
        errors["admin.email"] = "This email is already in use";
    }

    return {
        isUnique: Object.keys(errors).length === 0,
        errors: Object.keys(errors).length === 0 ? null : errors,
    };
};

/**
 * Create Gym with Admin atomically
 * Uses MongoDB session for transaction support
 */
exports.createGymWithAdmin = async (gymData, adminData, subscriptionData, superAdminId, session) => {
    try {
        // Generate gym code
        const gymCode = `GYM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Generate secure credentials
        const credentials = this.generateSecureCredentials();

        // Hash the temporary password using bcryptjs
        const hashedPassword = await bcrypt.hash(credentials.tempPassword, 10);

        // Prepare gym document
        const gymDocument = {
            // Gym Info
            name: gymData.name.trim(),
            email: gymData.email.toLowerCase().trim(),
            phone: gymData.phone.trim(),
            gymCode,
            address: {
                street: gymData.address?.street || "",
                city: gymData.address?.city || "",
                state: gymData.address?.state || "",
                zipCode: gymData.address?.zipCode || "",
                country: gymData.address?.country || "",
            },

            // Admin Info
            adminName: adminData.name.trim(),
            adminPhone: adminData.phone.trim(),
            password: hashedPassword, // Hashed temp password

            // Account Status
            accountStatus: "Active",
            mustChangePassword: credentials.mustChangePassword,
            isTemporaryPassword: credentials.isTemporary,

            // Subscription
            subscriptionPlan: subscriptionData.plan || "Basic",
            subscriptionStatus: subscriptionData.status || "Trial",
            subscriptionStartDate: new Date(subscriptionData.startDate || Date.now()),
            subscriptionEndDate:
                subscriptionData.trialDays ?
                new Date(Date.now() + subscriptionData.trialDays * 24 * 60 * 60 * 1000)
                : null,

            // Audit
            createdBy: superAdminId,
            isActive: true,
        };

        // Create Gym using transaction session
        const gym = await Gym.create([gymDocument], { session });

        // Create Audit Log
        const auditLog = await AuditLog.create(
            [
                {
                    action: "ONBOARD_GYM",
                    actor: superAdminId,
                    gym: gym[0]._id,
                    status: "SUCCESS",
                    details: {
                        gymName: gym[0].name,
                        adminName: adminData.name,
                        subscriptionPlan: subscriptionData.plan,
                        note: "Gym onboarded successfully",
                    },
                },
            ],
            { session }
        );

        return {
            success: true,
            gym: gym[0],
            credentials: {
                email: adminData.email.toLowerCase().trim(),
                tempPassword: credentials.tempPassword,
                expiresIn: credentials.expiresIn,
                mustChangePassword: credentials.mustChangePassword,
                note: "This is a temporary password. Must be changed on first login.",
            },
            auditLog: auditLog[0],
        };
    } catch (err) {
        // Log failed attempt
        await AuditLog.create(
            [
                {
                    action: "ONBOARD_GYM",
                    actor: superAdminId,
                    status: "FAILED",
                    errorMessage: err.message,
                    details: {
                        gymName: gymData.name,
                        adminName: adminData.name,
                    },
                },
            ],
            { session }
        );

        throw err;
    }
};

/**
 * Format gym response (exclude sensitive fields)
 */
exports.formatGymResponse = (gym) => {
    return {
        _id: gym._id,
        name: gym.name,
        email: gym.email,
        phone: gym.phone,
        gymCode: gym.gymCode,
        adminName: gym.adminName,
        subscriptionPlan: gym.subscriptionPlan,
        subscriptionStatus: gym.subscriptionStatus,
        isActive: gym.isActive,
        accountStatus: gym.accountStatus,
        createdAt: gym.createdAt,
    };
};
