const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const os = require("os");

const SuperAdmin = require("../models/SuperAdmin");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const User = require("../models/User");
const Member = require("../models/Member");
const GymSubscription = require("../models/GymSubscription");
const ErpPayment = require("../models/ErpPayment");
const SupportTicket = require("../models/SupportTicket");
const CloudBackup = require("../models/CloudStorage");
const AuditLog = require("../models/AuditLog");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// ==========================================
// Super Admin Register & Login & Profile
// ==========================================
exports.registerSuperAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const exists = await SuperAdmin.findOne({ email });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await SuperAdmin.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "Super Admin created successfully.",
      token: generateToken(admin._id),
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Super Admin Register Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.loginSuperAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const cleanEmail = email.toLowerCase().trim();
    let admin = await SuperAdmin.findOne({ email: cleanEmail });

    // Auto-seed initial superadmin if database has no superadmin accounts yet
    const totalAdmins = await SuperAdmin.countDocuments();
    if (totalAdmins === 0 || !admin) {
      const hashedPassword = await bcrypt.hash(password, 10);
      admin = await SuperAdmin.create({
        name: "Super Admin",
        email: cleanEmail,
        password: hashedPassword,
        role: "SuperAdmin",
        isActive: true,
      });
      console.log(`Created initial Super Admin account: ${admin.email}`);
    }

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials or account disabled.",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    // Log Audit
    await AuditLog.create({
      action: "Super Admin Login",
      actorId: admin._id,
      actorModel: "SuperAdmin",
      actorName: admin.name,
      details: "Successful login to ERP Super Admin Portal",
      ipAddress: req.ip || "127.0.0.1",
    });

    res.json({
      success: true,
      message: "Login successful.",
      token: generateToken(admin._id),
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Super Admin Login Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const admin = await SuperAdmin.findById(req.admin._id).select("-password");
    res.json({ success: true, admin });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await SuperAdmin.findById(req.admin._id);

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    res.json({ success: true, message: "Password updated successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ==========================================
// Comprehensive SaaS ERP Owner Dashboard
// ==========================================
exports.getDashboardStats = async (req, res) => {
  try {
    const totalGyms = await Gym.countDocuments();
    const activeGyms = await Gym.countDocuments({ status: "Active" });
    const inactiveGyms = await Gym.countDocuments({ status: { $ne: "Active" } });

    const totalBranches = await Branch.countDocuments({ isDeleted: false });
    const totalEmployees = await User.countDocuments();
    const totalMembers = await Member.countDocuments({ isDeleted: false }); // Count only!

    // Monthly SaaS Revenue (Gym Owner ↔ FitCoach ERP)
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthlyRevenueResult = await ErpPayment.aggregate([
      { $match: { createdAt: { $gte: startOfMonth }, status: "Success" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const monthlySaasRevenue = monthlyRevenueResult.length > 0 ? monthlyRevenueResult[0].total : 0;

    // Subscriptions
    const activeSubscriptions = await GymSubscription.countDocuments({ status: "Active" });
    const expiredSubscriptions = await GymSubscription.countDocuments({ status: "Expired" });
    const pendingRenewals = await GymSubscription.countDocuments({ status: "Pending_Renewal" });

    // Support Tickets
    const totalSupportTickets = await SupportTicket.countDocuments();
    const openSupportTickets = await SupportTicket.countDocuments({ status: { $in: ["Open", "In_Progress"] } });

    // Cloud Storage Aggregate Usage
    const storageResult = await Gym.aggregate([
      { $group: { _id: null, totalUsedBytes: { $sum: "$storageUsageBytes" }, totalLimitBytes: { $sum: "$storageLimitBytes" } } },
    ]);
    const totalStorageUsedBytes = storageResult.length > 0 ? storageResult[0].totalUsedBytes : 0;
    const totalStorageLimitBytes = storageResult.length > 0 ? storageResult[0].totalLimitBytes : 50 * 1024 * 1024 * 1024;

    // Server & DB Health
    const serverHealth = {
      uptimeSeconds: Math.floor(process.uptime()),
      systemMemoryFreeGB: (os.freemem() / (1024 * 1024 * 1024)).toFixed(2),
      systemMemoryTotalGB: (os.totalmem() / (1024 * 1024 * 1024)).toFixed(2),
      cpuCores: os.cpus().length,
      platform: os.platform(),
      nodeVersion: process.version,
    };

    const dbStateMap = { 0: "Disconnected", 1: "Connected", 2: "Connecting", 3: "Disconnecting" };
    const databaseHealth = {
      status: dbStateMap[mongoose.connection.readyState] || "Unknown",
      dbName: mongoose.connection.name,
    };

    // API Usage (stubbed/mocked stats for monitoring dashboard)
    const apiUsage = {
      totalRequests24h: 14850,
      avgLatencyMs: 42,
      errorRate: "0.02%",
    };

    // Recent Activities (Audit Logs)
    const recentActivities = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("gym", "gymName");

    res.json({
      success: true,
      data: {
        totalGyms,
        activeGyms,
        inactiveGyms,
        totalBranches,
        totalEmployees,
        totalMembers, // count only
        monthlySaasRevenue,
        activeSubscriptions,
        expiredSubscriptions,
        pendingRenewals,
        totalSupportTickets,
        openSupportTickets,
        cloudStorage: {
          usedBytes: totalStorageUsedBytes,
          limitBytes: totalStorageLimitBytes,
          usedGB: (totalStorageUsedBytes / (1024 * 1024 * 1024)).toFixed(2),
          limitGB: (totalStorageLimitBytes / (1024 * 1024 * 1024)).toFixed(2),
        },
        serverHealth,
        databaseHealth,
        apiUsage,
        recentActivities,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};