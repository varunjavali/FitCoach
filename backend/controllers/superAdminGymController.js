const Gym = require("../models/Gym");
const User = require("../models/User");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const RolePermission = require("../models/RolePermission");
const Plan = require("../models/Plan");
const GymSubscription = require("../models/GymSubscription");
const AuditLog = require("../models/AuditLog");
const bcrypt = require("bcryptjs");

// Generate unique Gym Code
const generateGymCode = async () => {
  const count = await Gym.countDocuments();
  return `FIT-GYM${String(count + 1).padStart(4, "0")}`;
};

// Create Gym
exports.createGym = async (req, res) => {
  try {
    const { gymName, ownerName, email, phone, address, city, state, planId, adminPassword } = req.body;

    if (!gymName || !ownerName || !email || !phone) {
      return res.status(400).json({ success: false, message: "Required fields missing." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    const existingGym = await Gym.findOne({
      $or: [{ email: cleanEmail }, { phone: cleanPhone }]
    });

    if (existingGym) {
      const field = existingGym.email === cleanEmail ? `Email '${cleanEmail}'` : `Phone '${cleanPhone}'`;
      return res.status(400).json({
        success: false,
        message: `${field} is already registered to Gym '${existingGym.gymName}' (${existingGym.gymCode}).`
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: cleanEmail }, { phone: cleanPhone }]
    });

    if (existingUser) {
      const field = existingUser.email === cleanEmail ? `Email '${cleanEmail}'` : `Phone '${cleanPhone}'`;
      return res.status(400).json({
        success: false,
        message: `${field} is already registered to user '${existingUser.fullName}'.`
      });
    }

    let plan = await Plan.findById(planId);
    if (!plan) {
      plan = await Plan.findOne({ code: "STARTER" }) || await Plan.create({
        name: "Starter Plan",
        code: "STARTER",
        price: 2999,
        maxBranches: 1,
        maxEmployees: 5,
        maxMembers: 100,
        storageLimitGB: 5,
      });
    }

    const gymCode = await generateGymCode();
    const newGym = await Gym.create({
      gymCode,
      gymName,
      ownerName,
      email: cleanEmail,
      phone: cleanPhone,
      address: address || "",
      city: city || "",
      state: state || "",
      plan: plan._id,
      status: "Active",
      storageLimitBytes: (plan.storageLimitGB || 5) * 1024 * 1024 * 1024,
      createdBy: req.admin._id,
    });

    // Auto-generate adminPassword if not provided
    const finalAdminPassword = adminPassword || Math.random().toString(36).slice(-8);

    // Create Initial Gym Admin User
    let gymAdminUser = null;

    let gymAdminRole = await Role.findOne({ name: "Gym Admin" });
    if (!gymAdminRole) {
      // Fallback: check without space
      gymAdminRole = await Role.findOne({ name: "GymAdmin" });
    }
    if (!gymAdminRole) {
      gymAdminRole = await Role.create({
        name: "Gym Admin",
        description: "Full Gym Owner Administrator Access",
        isSystemRole: true,
      });
    }

    // =====================================================
    // Seed default permissions for the Gym Admin role.
    // Without RolePermission records, a newly provisioned
    // Gym Admin would have zero permissions and be locked
    // out of operating their own gym (all routes 403).
    // This mirrors the seeder behavior: Gym Admin receives
    // every permission except the platform-level Settings.
    // =====================================================
    const existingRolePermissions = await RolePermission.countDocuments({
      role: gymAdminRole._id,
    });

    if (existingRolePermissions === 0) {
      const activePermissions = await Permission.find({
        status: "Active",
        isDeleted: false,
      });

      const gymAdminPermissions = activePermissions
        .filter((permission) => permission.module !== "Settings")
        .map((permission) => ({
          role: gymAdminRole._id,
          permission: permission._id,
          isAllowed: true,
          createdBy: req.admin._id,
        }));

      if (gymAdminPermissions.length > 0) {
        await RolePermission.insertMany(gymAdminPermissions);
        console.log(
          `Seeded ${gymAdminPermissions.length} permissions for Gym Admin role (${gymAdminRole.name}).`
        );
      }
    }

    const nameParts = ownerName.trim().split(" ");
    const firstName = nameParts[0] || ownerName;
    const lastName = nameParts.slice(1).join(" ") || "";

    gymAdminUser = await User.create({
      firstName,
      lastName,
      fullName: ownerName,
      email: cleanEmail,
      phone: cleanPhone,
      password: finalAdminPassword,
      gym: newGym._id,
      role: gymAdminRole._id,
      status: "Active",
    });

    newGym.assignedAdmin = gymAdminUser._id;
    await newGym.save();

    // Create Subscription Record
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    await GymSubscription.create({
      gym: newGym._id,
      plan: plan._id,
      status: "Active",
      startDate: new Date(),
      endDate,
      pricePaid: plan.price || 0,
      createdBy: req.admin._id,
    });

    await AuditLog.create({
      action: "Gym Created",
      actorId: req.admin._id,
      actorModel: "SuperAdmin",
      actorName: req.admin.name,
      gym: newGym._id,
      details: `Created new Gym '${gymName}' with code ${gymCode}`,
      ipAddress: req.ip || "127.0.0.1",
    });

    res.status(201).json({
      success: true,
      message: "Gym onboarded successfully.",
      data: newGym,
      adminUser: { id: gymAdminUser._id, email: gymAdminUser.email, generatedPassword: finalAdminPassword },
    });
  } catch (error) {
    console.error("Create Gym Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Gyms
exports.getGyms = async (req, res) => {
  try {
    const { status, search } = req.query;
    let filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { gymName: { $regex: search, $options: "i" } },
        { ownerName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { gymCode: { $regex: search, $options: "i" } },
      ];
    }

    const gyms = await Gym.find(filter)
      .populate("plan", "name code price maxBranches maxMembers maxEmployees storageLimitGB")
      .populate("assignedAdmin", "fullName email phone")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: gyms.length, data: gyms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Gym Info
exports.getGymById = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id)
      .populate("plan")
      .populate("assignedAdmin", "fullName email phone lastLogin");

    if (!gym) {
      return res.status(404).json({ success: false, message: "Gym not found." });
    }

    res.json({ success: true, data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Approve Gym
exports.approveGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.status = "Active";
    await gym.save();

    await AuditLog.create({
      action: "Gym Approved",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Approved Gym '${gym.gymName}'`,
    });

    res.json({ success: true, message: "Gym approved successfully.", data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Suspend Gym
exports.suspendGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.status = "Suspended";
    await gym.save();

    await AuditLog.create({
      action: "Gym Suspended",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Suspended Gym '${gym.gymName}'`,
    });

    res.json({ success: true, message: "Gym suspended.", data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Activate Gym
exports.activateGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.status = "Active";
    await gym.save();

    await AuditLog.create({
      action: "Gym Activated",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Activated Gym '${gym.gymName}'`,
    });

    res.json({ success: true, message: "Gym activated.", data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Gym
exports.deleteGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.status = "Deactivated";
    await gym.save();

    await AuditLog.create({
      action: "Gym Deactivated",
      actorId: req.admin._id,
      actorName: req.admin.name,
      gym: gym._id,
      details: `Deactivated Gym '${gym.gymName}'`,
    });

    res.json({ success: true, message: "Gym status set to deactivated." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Assign Gym Admin
exports.assignGymAdmin = async (req, res) => {
  try {
    const { userId } = req.body;
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    gym.assignedAdmin = user._id;
    await gym.save();

    res.json({ success: true, message: "Gym Admin assigned successfully.", data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Storage Usage / Limit
exports.updateGymStorage = async (req, res) => {
  try {
    const { storageLimitGB } = req.body;
    const gym = await Gym.findById(req.params.id);
    if (!gym) return res.status(404).json({ success: false, message: "Gym not found." });

    gym.storageLimitBytes = storageLimitGB * 1024 * 1024 * 1024;
    await gym.save();

    res.json({ success: true, message: "Storage quota updated.", data: gym });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
