const Client = require("../models/Client");
const Trainer = require("../models/Trainer");
const bcrypt = require("bcryptjs");

// ===============================
// Create Client (Gym Admin)
// ===============================
exports.createClient = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            trainerId,
            age,
            gender,
            height,
            weight,
            goal,
            medicalHistory,
            notes,
            membershipDuration,
            totalFees,
        } = req.body;

        // Validate required fields
        if (!trainerId) {
            return res.status(400).json({
                message: "Trainer assignment is required",
            });
        }

        // Check if trainer exists and belongs to this gym
        const trainer = await Trainer.findOne({
            _id: trainerId,
            gym: req.gym._id,
        });

        if (!trainer) {
            return res.status(400).json({
                message: "Invalid trainer. Trainer not found in this gym.",
            });
        }

        // Check if client with this email already exists globally
        const exists = await Client.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: "Client with this email already exists",
            });
        }

        // Generate secure temporary password if not provided
        const tempPassword = password || generateTempPassword();
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // Calculate membership dates
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + (membershipDuration || 1));

        const client = await Client.create({
            gym: req.gym._id,
            trainer: trainerId,
            name,
            email: email.toLowerCase(),
            phone,
            password: hashedPassword,
            age: age || null,
            gender: gender || "Male",
            height: height || null,
            weight: weight || null,
            goal: goal || "",
            medicalHistory: medicalHistory || "",
            notes: notes || "",
            membershipDuration: membershipDuration || 1,
            membershipStartDate: startDate,
            membershipEndDate: endDate,
            totalFees: totalFees || 0,
            amountPaid: 0,
            balanceDue: totalFees || 0,
            membershipStatus: "Active",
        });

        res.status(201).json({
            message: "Client created successfully",
            temporaryPassword: tempPassword,
            client: {
                id: client._id,
                name: client.name,
                email: client.email,
                phone: client.phone,
                trainer: {
                    id: trainer._id,
                    name: trainer.name,
                },
                age: client.age,
                gender: client.gender,
                height: client.height,
                weight: client.weight,
                goal: client.goal,
                membershipDuration: client.membershipDuration,
                membershipStartDate: client.membershipStartDate,
                membershipEndDate: client.membershipEndDate,
                membershipStatus: client.membershipStatus,
                createdAt: client.createdAt,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get All Clients (Gym Admin)
// ===============================
exports.getClients = async (req, res) => {
    try {
        const clients = await Client.find({ gym: req.gym._id })
            .populate("trainer", "name email phone specialization branch")
            .sort({ createdAt: -1 });

        res.json(clients);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Single Client (Gym Admin)
// ===============================
exports.getClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        }).populate("trainer", "name email phone specialization branch profilePhoto");

        if (!client) {
            return res.status(404).json({
                message: "Client not found",
            });
        }

        res.json(client);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Update Client (Gym Admin)
// ===============================
exports.updateClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!client) {
            return res.status(404).json({
                message: "Client not found",
            });
        }

        // Update basic fields
        client.name = req.body.name ?? client.name;
        client.email = req.body.email
            ? req.body.email.toLowerCase()
            : client.email;
        client.phone = req.body.phone ?? client.phone;
        client.age = req.body.age ?? client.age;
        client.gender = req.body.gender ?? client.gender;
        client.height = req.body.height ?? client.height;
        client.weight = req.body.weight ?? client.weight;
        client.goal = req.body.goal ?? client.goal;
        client.medicalHistory = req.body.medicalHistory ?? client.medicalHistory;
        client.notes = req.body.notes ?? client.notes;

        // Update trainer if provided
        if (req.body.trainerId) {
            const trainer = await Trainer.findOne({
                _id: req.body.trainerId,
                gym: req.gym._id,
            });

            if (!trainer) {
                return res.status(400).json({
                    message: "Invalid trainer. Trainer not found in this gym.",
                });
            }

            client.trainer = req.body.trainerId;
        }

        // Update membership if provided
        if (req.body.membershipDuration !== undefined) {
            client.membershipDuration = req.body.membershipDuration;
        }
        if (req.body.membershipStartDate) {
            client.membershipStartDate = new Date(req.body.membershipStartDate);
        }
        if (req.body.membershipEndDate) {
            client.membershipEndDate = new Date(req.body.membershipEndDate);
        }
        if (req.body.membershipStatus) {
            client.membershipStatus = req.body.membershipStatus;
        }

        // Update payment fields if provided
        if (req.body.totalFees !== undefined) {
            client.totalFees = req.body.totalFees;
        }
        if (req.body.amountPaid !== undefined) {
            client.amountPaid = req.body.amountPaid;
            client.balanceDue = client.totalFees - client.amountPaid;
        }

        // Update password if provided
        if (req.body.password) {
            client.password = await bcrypt.hash(req.body.password, 10);
        }

        await client.save();

        // Populate trainer for response
        await client.populate("trainer", "name email phone specialization branch");

        res.json({
            message: "Client updated successfully",
            client,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Activate/Deactivate Client (Gym Admin)
// ===============================
exports.toggleClientStatus = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!client) {
            return res.status(404).json({
                message: "Client not found",
            });
        }

        client.isActive = !client.isActive;
        await client.save();

        res.json({
            message: `Client ${client.isActive ? "activated" : "deactivated"} successfully`,
            client: {
                id: client._id,
                name: client.name,
                isActive: client.isActive,
            },
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Delete Client (Gym Admin)
// ===============================
exports.deleteClient = async (req, res) => {
    try {
        const client = await Client.findOneAndDelete({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!client) {
            return res.status(404).json({
                message: "Client not found",
            });
        }

        res.json({
            message: "Client deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Change Client Trainer (Gym Admin)
// ===============================
exports.changeTrainer = async (req, res) => {
    try {
        const { trainerId } = req.body;

        if (!trainerId) {
            return res.status(400).json({
                message: "Trainer ID is required",
            });
        }

        // Check if trainer exists and belongs to this gym
        const trainer = await Trainer.findOne({
            _id: trainerId,
            gym: req.gym._id,
            isActive: true,
            status: "Active",
        });

        if (!trainer) {
            return res.status(400).json({
                message: "Invalid trainer. Trainer not found or inactive.",
            });
        }

        const client = await Client.findOne({
            _id: req.params.id,
            gym: req.gym._id,
        });

        if (!client) {
            return res.status(404).json({
                message: "Client not found",
            });
        }

        client.trainer = trainerId;
        await client.save();

        await client.populate("trainer", "name email phone specialization branch");

        res.json({
            message: "Client trainer changed successfully",
            client,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Clients by Trainer (Gym Admin)
// ===============================
exports.getClientsByTrainer = async (req, res) => {
    try {
        const { trainerId } = req.query;

        const query = { gym: req.gym._id };
        if (trainerId) {
            query.trainer = trainerId;
        }

        const clients = await Client.find(query)
            .populate("trainer", "name email phone specialization branch")
            .sort({ createdAt: -1 });

        res.json(clients);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
};

// ===============================
// Get Active Clients (Gym Admin)
// ===============================
exports.getActiveClients = async (req, res) => {
    try {
        const clients = await Client.find({
            gym: req.gym._id,
            isActive: true,
        })
            .populate("trainer", "name email phone specialization branch")
            .sort({ createdAt: -1 });

        res.json(clients);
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