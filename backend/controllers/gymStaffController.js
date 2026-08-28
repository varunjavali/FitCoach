const GymStaff = require("../models/GymStaff");
const bcrypt = require("bcryptjs");

function generateTempPassword() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

const FULL_PERMISSIONS = {
  "dashboard.view": true,
  "clients.view": true,
  "clients.create": true,
  "clients.edit": true,
  "clients.delete": true,
  "trainers.view": true,
  "trainers.create": true,
  "trainers.edit": true,
  "trainers.delete": true,
  "payments.view": true,
  "payments.create": true,
  "payments.delete": true,
  "memberships.view": true,
  "memberships.renew": true,
  "staff.view": true,
  "staff.manage": true,
};

const ROLE_PRESETS = {
  Owner: { ...FULL_PERMISSIONS },
  Manager: { ...FULL_PERMISSIONS, "staff.manage": false },
  Receptionist: {
    "dashboard.view": true,
    "clients.view": true,
    "clients.create": true,
    "clients.edit": true,
    "clients.delete": false,
    "trainers.view": true,
    "trainers.create": false,
    "trainers.edit": false,
    "trainers.delete": false,
    "payments.view": false,
    "payments.create": false,
    "payments.delete": false,
    "memberships.view": true,
    "memberships.renew": true,
    "staff.view": false,
    "staff.manage": false,
  },
  Accountant: {
    "dashboard.view": true,
    "clients.view": true,
    "clients.create": false,
    "clients.edit": false,
    "clients.delete": false,
    "trainers.view": false,
    "trainers.create": false,
    "trainers.edit": false,
    "trainers.delete": false,
    "payments.view": true,
    "payments.create": true,
    "payments.delete": true,
    "memberships.view": true,
    "memberships.renew": false,
    "staff.view": false,
    "staff.manage": false,
  },
  Custom: { ...FULL_PERMISSIONS, "staff.manage": false },
};

exports.createStaff = async (req, res) => {
  try {
    const { name, email, phone, password, role, permissions } = req.body;

    const exists = await GymStaff.findOne({
      gym: req.gym._id,
      email: email.toLowerCase(),
    });

    if (exists) {
      return res.status(400).json({ message: "Staff member with this email already exists in your gym." });
    }

    const tempPassword = password || generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const assignedRole = role || "Custom";
    const assignedPermissions = permissions || ROLE_PRESETS[assignedRole] || ROLE_PRESETS.Custom;

    const staff = await GymStaff.create({
      gym: req.gym._id,
      name,
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      role: assignedRole,
      permissions: assignedPermissions,
      status: "Active",
      isActive: true,
    });

    res.status(201).json({
      message: "Staff member created successfully",
      temporaryPassword: tempPassword,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        permissions: staff.permissions,
        status: staff.status,
        createdAt: staff.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStaffList = async (req, res) => {
  try {
    const staffList = await GymStaff.find({ gym: req.gym._id })
      .select("-password")
      .sort({ isPrimaryOwner: -1, createdAt: -1 });

    res.json(staffList);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStaff = async (req, res) => {
  try {
    const staff = await GymStaff.findOne({ _id: req.params.id, gym: req.gym._id }).select("-password");
    if (!staff) return res.status(404).json({ message: "Staff member not found" });

    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStaff = async (req, res) => {
  try {
    const staff = await GymStaff.findOne({ _id: req.params.id, gym: req.gym._id });
    if (!staff) return res.status(404).json({ message: "Staff member not found" });

    staff.name = req.body.name ?? staff.name;
    staff.email = req.body.email ? req.body.email.toLowerCase() : staff.email;
    staff.phone = req.body.phone ?? staff.phone;
    staff.role = req.body.role ?? staff.role;

    if (req.body.permissions) {
      staff.permissions = { ...staff.permissions, ...req.body.permissions };
    } else if (req.body.role && ROLE_PRESETS[req.body.role]) {
      staff.permissions = ROLE_PRESETS[req.body.role];
    }

    if (req.body.status) {
      staff.status = req.body.status;
      staff.isActive = req.body.status === "Active";
    }

    if (req.body.password) {
      staff.password = await bcrypt.hash(req.body.password, 10);
    }

    await staff.save();

    res.json({
      message: "Staff member updated successfully",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        permissions: staff.permissions,
        status: staff.status,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleStaffStatus = async (req, res) => {
  try {
    const staff = await GymStaff.findOne({ _id: req.params.id, gym: req.gym._id });
    if (!staff) return res.status(404).json({ message: "Staff member not found" });

    if (staff.isPrimaryOwner) {
      return res.status(400).json({ message: "Cannot deactivate primary gym owner" });
    }

    staff.isActive = !staff.isActive;
    staff.status = staff.isActive ? "Active" : "Inactive";
    await staff.save();

    res.json({
      message: `Staff member ${staff.isActive ? "activated" : "deactivated"} successfully`,
      staff,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    const staff = await GymStaff.findOne({ _id: req.params.id, gym: req.gym._id });
    if (!staff) return res.status(404).json({ message: "Staff member not found" });

    if (staff.isPrimaryOwner) {
      return res.status(400).json({ message: "Cannot delete primary gym owner account" });
    }

    await staff.deleteOne();

    res.json({ message: "Staff member deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
