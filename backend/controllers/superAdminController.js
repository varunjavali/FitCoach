const SuperAdmin = require("../models/SuperAdmin");
const Gym = require("../models/Gym");
const AuditLog = require("../models/AuditLog");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const gymOnboardingService = require("../services/gymOnboardingService");

// ===============================
// Super Admin Login
// ===============================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const superAdmin = await SuperAdmin.findOne({ email });

    if (!superAdmin) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    if (!superAdmin.isActive) {
      return res.status(403).json({
        message: "Account is deactivated. Please contact support.",
      });
    }

    const match = await bcrypt.compare(password, superAdmin.password);

    if (!match) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    superAdmin.lastLogin = new Date();
    await superAdmin.save();

    const token = jwt.sign(
      {
        id: superAdmin._id,
        role: "superAdmin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      message: "Login Successful",
      token,
      superAdmin: {
        id: superAdmin._id,
        name: superAdmin.name,
        email: superAdmin.email,
        role: "superAdmin",
      },
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Super Admin Profile
// ===============================
exports.getProfile = async (req, res) => {
  try {
    const superAdmin = await SuperAdmin.findById(req.superAdmin._id).select(
      "-password"
    );
    res.json(superAdmin);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Update Super Admin Profile
// ===============================
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    const superAdmin = await SuperAdmin.findById(req.superAdmin._id);

    if (!superAdmin) {
      return res.status(404).json({
        message: "Super Admin not found",
      });
    }

    if (name) superAdmin.name = name;
    if (phone) superAdmin.phone = phone;

    await superAdmin.save();

    res.json({
      message: "Profile updated successfully",
      superAdmin: superAdmin.select("-password"),
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Dashboard Stats
// ===============================
exports.getDashboard = async (req, res) => {
  try {
    const totalGyms = await Gym.countDocuments();
    const activeGyms = await Gym.countDocuments({ isActive: true });
    const inactiveGyms = await Gym.countDocuments({ isActive: false });

    const subscriptionStats = await Gym.aggregate([
      {
        $group: {
          _id: "$subscriptionPlan",
          count: { $sum: 1 },
        },
      },
    ]);

    const subscriptionStatusStats = await Gym.aggregate([
      {
        $group: {
          _id: "$subscriptionStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalGyms,
      activeGyms,
      inactiveGyms,
      subscriptionStats,
      subscriptionStatusStats,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get All Gyms
// ===============================
exports.getAllGyms = async (req, res) => {
  try {
    const { search, status, plan, page = 1, limit = 10 } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { gymCode: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "active") query.isActive = true;
    if (status === "inactive") query.isActive = false;

    if (plan) query.subscriptionPlan = plan;

    const skip = (page - 1) * limit;
    const gyms = await Gym.find(query)
      .select("-password")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Gym.countDocuments(query);

    res.json({
      gyms,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Onboard New Gym (Complete Flow)
// ===============================
exports.onboardGym = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { gym, admin, subscription } = req.body;

    // Step 1: Validate input data
    const validation = gymOnboardingService.validateGymOnboardingData({
      gym,
      admin,
      subscription,
    });

    if (!validation.isValid) {
      await session.abortTransaction();
      return res.status(400).json({
        message: "Validation failed",
        errors: validation.errors,
      });
    }

    // Step 2: Check email uniqueness
    const emailCheck = await gymOnboardingService.checkEmailUniqueness(gym.email, admin.email);

    if (!emailCheck.isUnique) {
      await session.abortTransaction();
      return res.status(400).json({
        message: "Email validation failed",
        errors: emailCheck.errors,
      });
    }

    // Step 3: Create gym with admin atomically
    const result = await gymOnboardingService.createGymWithAdmin(
      gym,
      admin,
      subscription,
      req.superAdmin._id,
      session
    );

    // Step 4: Commit transaction
    await session.commitTransaction();

    // Step 5: Return response with credentials (shown only once)
    res.status(201).json({
      message: "Gym onboarded successfully",
      gym: gymOnboardingService.formatGymResponse(result.gym),
      credentials: result.credentials,
      auditLog: {
        _id: result.auditLog._id,
        action: result.auditLog.action,
        timestamp: result.auditLog.createdAt,
      },
      warning:
        "⚠️ Store these credentials securely. The temporary password will expire in 24 hours.",
    });
  } catch (err) {
    await session.abortTransaction();
    console.error("[ERROR] Gym onboarding failed:", err);

    res.status(500).json({
      message: err.message || "Failed to onboard gym",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  } finally {
    await session.endSession();
  }
};

// ===============================
// Create New Gym (Legacy - for backward compatibility)
// ===============================
exports.createGym = async (req, res) => {
  try {
    const { name, email, phone, address, city, country } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({
        message: "Name, email, and phone are required",
      });
    }

    // Check if email already exists
    const existing = await Gym.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // Generate gym code
    const gymCode = `GYM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create new gym
    const gym = await Gym.create({
      name,
      email,
      phone,
      gymCode,
      address: address || "",
      city: city || "",
      country: country || "",
      password: "temp", // Will be hashed by pre-save hook
      isActive: true,
      subscriptionPlan: "Basic",
      subscriptionStatus: "Trial",
    });

    res.status(201).json({
      message: "Gym created successfully",
      gym: {
        _id: gym._id,
        name: gym.name,
        email: gym.email,
        phone: gym.phone,
        gymCode: gym.gymCode,
        isActive: gym.isActive,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Gym Details
// ===============================
exports.getGymDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const gym = await Gym.findById(id).select("-password");

    if (!gym) {
      return res.status(404).json({
        message: "Gym not found",
      });
    }

    res.json(gym);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Update Gym
// ===============================
exports.updateGym = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address, subscriptionPlan, subscriptionStatus } =
      req.body;

    const gym = await Gym.findById(id);

    if (!gym) {
      return res.status(404).json({
        message: "Gym not found",
      });
    }

    if (name) gym.name = name;
    if (email && email !== gym.email) {
      const exists = await Gym.findOne({ email });
      if (exists) {
        return res.status(400).json({ message: "Email already in use" });
      }
      gym.email = email;
    }
    if (phone) gym.phone = phone;
    if (address) gym.address = { ...gym.address, ...address };
    if (subscriptionPlan) gym.subscriptionPlan = subscriptionPlan;
    if (subscriptionStatus) gym.subscriptionStatus = subscriptionStatus;

    await gym.save();

    res.json({
      message: "Gym updated successfully",
      gym: gym,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Activate/Deactivate Gym
// ===============================
exports.toggleGymStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const gym = await Gym.findById(id);

    if (!gym) {
      return res.status(404).json({
        message: "Gym not found",
      });
    }

    gym.isActive = isActive;
    await gym.save();

    res.json({
      message: `Gym ${isActive ? "activated" : "deactivated"} successfully`,
      gym,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ===============================
// Get Platform Analytics
// ===============================
exports.getAnalytics = async (req, res) => {
  try {
    const allGyms = await Gym.find();

    const totalRevenue = allGyms.reduce((sum, gym) => {
      // Placeholder: in real app, track actual payments
      return sum;
    }, 0);

    const recentGyms = await Gym.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email subscriptionPlan createdAt");

    res.json({
      totalRevenue,
      recentGyms,
      allGyms: allGyms.length,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
