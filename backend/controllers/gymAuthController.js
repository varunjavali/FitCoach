const Gym = require("../models/Gym");
const Trainer = require("../models/Trainer");
const Client = require("../models/Client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ===============================
// Gym Admin Register
// ===============================
exports.register = async (req, res) => {
    try {
        const { name, email, phone, password, address, gymCode } = req.body;

        const exists = await Gym.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: "Gym with this email already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate gymCode if not provided
        const generatedGymCode = gymCode || `GYM${Date.now().toString().slice(-6)}`;

        const gym = await Gym.create({
            name,
            email,
            phone,
            password: hashedPassword,
            address: address || {},
            gymCode: generatedGymCode,
        });

        const token = jwt.sign(
            {
                id: gym._id,
                role: "gymAdmin",
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            }
        );

        res.status(201).json({
            message: "Gym registered successfully",
            token,
            gym: {
                id: gym._id,
                name: gym.name,
                email: gym.email,
                phone: gym.phone,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
const GymStaff = require("../models/GymStaff");

// ===============================
// Gym Admin / Staff Login
// ===============================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = (email || "").toLowerCase().trim();

        // 1. Try finding primary Gym account
        const gym = await Gym.findOne({ email: normalizedEmail });

        if (gym) {
            if (!gym.isActive) {
                return res.status(403).json({ message: "Account is deactivated. Please contact support." });
            }

            const match = await bcrypt.compare(password, gym.password);
            if (!match) {
                return res.status(400).json({ message: "Invalid Password" });
            }

            gym.lastLogin = new Date();
            await gym.save();

            const token = jwt.sign(
                { id: gym._id, role: "gymAdmin", isStaff: false },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            return res.json({
                message: "Login Successful",
                token,
                role: "Owner",
                permissions: {
                    manageClients: true,
                    manageTrainers: true,
                    managePayments: true,
                    manageMemberships: true,
                    manageStaff: true,
                },
                gym: {
                    id: gym._id,
                    name: gym.name,
                    email: gym.email,
                    phone: gym.phone,
                    subscriptionPlan: gym.subscriptionPlan,
                    subscriptionStatus: gym.subscriptionStatus,
                },
            });
        }

        // 2. Try finding Gym Staff account
        const staff = await GymStaff.findOne({ email: normalizedEmail }).populate("gym");

        if (staff) {
            if (!staff.isActive) {
                return res.status(403).json({ message: "Staff account is deactivated." });
            }
            if (!staff.gym || !staff.gym.isActive) {
                return res.status(403).json({ message: "Gym account is inactive." });
            }

            const match = await bcrypt.compare(password, staff.password);
            if (!match) {
                return res.status(400).json({ message: "Invalid Password" });
            }

            staff.lastLogin = new Date();
            await staff.save();

            const token = jwt.sign(
                { id: staff.gym._id, staffId: staff._id, role: "gymAdmin", isStaff: true },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            return res.json({
                message: "Login Successful",
                token,
                role: staff.role,
                permissions: staff.permissions,
                gym: {
                    id: staff.gym._id,
                    name: staff.gym.name,
                    email: staff.gym.email,
                    phone: staff.gym.phone,
                    staffName: staff.name,
                    staffEmail: staff.email,
                },
            });
        }

        return res.status(400).json({ message: "Invalid Email or Password" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ===============================
// Get Gym Profile
// ===============================
exports.getProfile = async (req, res) => {
    try {
        const gym = await Gym.findById(req.gym._id).select("-password");
        res.json(gym);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Update Gym Profile
// ===============================
exports.updateProfile = async (req, res) => {
    try {
        const gym = await Gym.findById(req.gym._id);

        if (!gym) {
            return res.status(404).json({
                message: "Gym not found",
            });
        }

        gym.name = req.body.name ?? gym.name;
        gym.phone = req.body.phone ?? gym.phone;
        gym.address = req.body.address ?? gym.address;
        gym.settings = req.body.settings ?? gym.settings;

        if (req.body.logo) {
            gym.logo = req.body.logo;
        }

        await gym.save();

        res.json({
            message: "Profile updated successfully",
            gym: {
                id: gym._id,
                name: gym.name,
                email: gym.email,
                phone: gym.phone,
                address: gym.address,
                logo: gym.logo,
                settings: gym.settings,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Change Password
// ===============================
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const gym = await Gym.findById(req.gym._id);

        const match = await bcrypt.compare(currentPassword, gym.password);

        if (!match) {
            return res.status(400).json({
                message: "Current password is incorrect",
            });
        }

        gym.password = await bcrypt.hash(newPassword, 10);
        await gym.save();

        res.json({
            message: "Password changed successfully",
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};