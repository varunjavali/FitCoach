const Trainer = require("../models/Trainer");
const bcrypt = require("bcryptjs");

// ===============================
// Create Trainer (Gym Admin)
// ===============================
exports.createTrainer = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            gender,
            dateOfBirth,
            specialization,
            experience,
            profilePhoto,
            branch,
            status,
        } = req.body;

        // Check if trainer with this email already exists globally
        const exists = await Trainer.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: "Trainer with this email already exists",
            });
        }

        // Generate secure temporary password if not provided
        const tempPassword = password || generateTempPassword();
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const trainer = await Trainer.create({
            gym: req.gym._id,
            name,
            email: email.toLowerCase(),
            phone,
            password: hashedPassword,
            gender: gender || "Male",
            dateOfBirth: dateOfBirth || null,
            specialization: specialization || "",
            experience: experience || 0,
            profilePhoto: profilePhoto || "",
            branch: branch || "",
            status: status || "Active",
            isActive: status === "Inactive" ? false : true,
        });

        res.status(201).json({
            message: "Trainer created successfully",
            temporaryPassword: tempPassword,
            trainer: {
                id: trainer._id,
                name: trainer.name,
                email: trainer.email,
                phone: trainer.phone,
                gender: trainer.gender,
                dateOfBirth: trainer.dateOfBirth,
                specialization: trainer.specialization,
                experience: trainer.experience,
                profilePhoto: trainer.profilePhoto,
                branch: trainer.branch,
                status: trainer.status,
                isActive: trainer.isActive,
                createdAt: trainer.createdAt,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get All Trainers (Gym Admin)
// ===============================
exports.getTrainers = async (req, res) => {
    try {
        const trainers = await Trainer.find({ gym: req.gym._id })
            .select("-password")
            .sort({ createdAt: -1 });

        res.json(trainers);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Single Trainer (Gym Admin)
// ===============================
exports.getTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        }).select("-password");

        if (!trainer) {
            return res.status(404).json({
                message: "Trainer not found",
            });
        }

        res.json(trainer);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Update Trainer (Gym Admin)
// ===============================
exports.updateTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!trainer) {
            return res.status(404).json({
                message: "Trainer not found",
            });
        }

        // Update fields
        trainer.name = req.body.name ?? trainer.name;
        trainer.email = req.body.email
            ? req.body.email.toLowerCase()
            : trainer.email;
        trainer.phone = req.body.phone ?? trainer.phone;
        trainer.gender = req.body.gender ?? trainer.gender;
        trainer.dateOfBirth = req.body.dateOfBirth ?? trainer.dateOfBirth;
        trainer.specialization = req.body.specialization ?? trainer.specialization;
        trainer.experience = req.body.experience ?? trainer.experience;
        trainer.profilePhoto = req.body.profilePhoto ?? trainer.profilePhoto;
        trainer.branch = req.body.branch ?? trainer.branch;
        trainer.status = req.body.status ?? trainer.status;

        // Update isActive based on status
        if (req.body.status !== undefined) {
            trainer.isActive = req.body.status === "Inactive" ? false : true;
        }

        // Update password if provided
        if (req.body.password) {
            trainer.password = await bcrypt.hash(req.body.password, 10);
        }

        await trainer.save();

        res.json({
            message: "Trainer updated successfully",
            trainer: {
                id: trainer._id,
                name: trainer.name,
                email: trainer.email,
                phone: trainer.phone,
                gender: trainer.gender,
                dateOfBirth: trainer.dateOfBirth,
                specialization: trainer.specialization,
                experience: trainer.experience,
                profilePhoto: trainer.profilePhoto,
                branch: trainer.branch,
                status: trainer.status,
                isActive: trainer.isActive,
                updatedAt: trainer.updatedAt,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Activate/Deactivate Trainer (Gym Admin)
// ===============================
exports.toggleTrainerStatus = async (req, res) => {
    try {
        const trainer = await Trainer.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!trainer) {
            return res.status(404).json({
                message: "Trainer not found",
            });
        }

        trainer.isActive = !trainer.isActive;
        trainer.status = trainer.isActive ? "Active" : "Inactive";

        await trainer.save();

        res.json({
            message: `Trainer ${trainer.isActive ? "activated" : "deactivated"} successfully`,
            trainer: {
                id: trainer._id,
                name: trainer.name,
                status: trainer.status,
                isActive: trainer.isActive,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Delete Trainer (Gym Admin)
// ===============================
exports.deleteTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findOneAndDelete({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!trainer) {
            return res.status(404).json({
                message: "Trainer not found",
            });
        }

        res.json({
            message: "Trainer deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Active Trainers for Assignment (Gym Admin)
// ===============================
exports.getActiveTrainers = async (req, res) => {
    try {
        const trainers = await Trainer.find({
            gym: req.gym._id,
            isActive: true,
            status: "Active",
        })
            .select("name email phone specialization branch profilePhoto")
            .sort({ name: 1 });

        res.json(trainers);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// Helper function to generate secure temporary password
function generateTempPassword() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < 12; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}