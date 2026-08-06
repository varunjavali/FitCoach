const bcrypt = require("bcryptjs");

const Member = require("../models/Member");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const User = require("../models/User");
const Role = require("../models/Role");

// ======================================
// Generate Member Code
// ======================================
const generateMemberCode = async (gymId) => {
    const gym = await Gym.findById(gymId);

    if (!gym) {
        throw new Error("Gym not found");
    }

    const count = await Member.countDocuments({
        gym: gymId,
        isDeleted: false,
    });

    return `${gym.gymCode}-MEM${String(count + 1).padStart(5, "0")}`;
};

// ======================================
// Create Member
// ======================================
const createMember = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            gender,
            dateOfBirth,
            profileImage,
            phone,
            alternatePhone,
            email,
            password,
            address,
            city,
            state,
            country,
            pincode,
            emergencyContactName,
            emergencyContactPhone,
            emergencyRelationship,
            gym,
            branch,
            assignedTrainer,
            height,
            weight,
            bloodGroup,
            medicalConditions,
            allergies,
            fitnessGoal,
            notes,
        } = req.body;

        // Required Validation
        if (!firstName || !phone || !password || !gym || !branch) {
            return res.status(400).json({
                success: false,
                message:
                    "First Name, Phone, Password, Gym and Branch are required.",
            });
        }

        // Gym Validation
        const gymExists = await Gym.findById(gym);

        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        if (
            req.user.role.name === "GymAdmin" &&
            req.user.gym._id.toString() !== gym
        ) {
            return res.status(403).json({
                success: false,
                message: "Cannot create members for another gym.",
            });
        }

        // Branch Validation
        const branchExists = await Branch.findOne({
            _id: branch,
            gym: gym,
        });

        if (!branchExists) {
            return res.status(404).json({
                success: false,
                message: "Branch not found for selected gym.",
            });
        }

        // Trainer Validation
        if (assignedTrainer) {
            const trainerRole = await Role.findOne({
                name: "Trainer",
            });

            const trainerExists = await User.findOne({
                _id: assignedTrainer,
                role: trainerRole._id,
                status: "Active",
                isDeleted: false,
            });

            if (!trainerExists) {
                return res.status(404).json({
                    success: false,
                    message: "Trainer not found.",
                });
            }
        }

        // Phone Validation
        const phoneExists = await Member.findOne({  phone,
            isDeleted: false, });

        if (phoneExists) {
            return res.status(400).json({
                success: false,
                message: "Phone number already exists.",
            });
        }

        // Email Validation
        if (email) {
            const emailExists = await Member.findOne({ email,
                isDeleted: false, });

            if (emailExists) {
                return res.status(400).json({
                    success: false,
                    message: "Email already exists.",
                });
            }
        }

        // Generate Member Code
        const memberCode = await generateMemberCode(gym);

        // Create Member
        const member = new Member({
            memberCode,

            firstName,
            lastName,
            gender,
            dateOfBirth,
            profileImage,

            phone,
            alternatePhone,
            email,

            password,

            address,
            city,
            state,
            country,
            pincode,

            emergencyContactName,
            emergencyContactPhone,
            emergencyRelationship,

            gym,
            branch,
            assignedTrainer,

            height,
            weight,
            bloodGroup,
            medicalConditions,
            allergies,
            fitnessGoal,

            notes,

            createdBy: req.user._id,
        });

        await member.save();

        const populatedMember = await Member.findById(member._id)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId");

        res.status(201).json({
            success: true,
            message: "Member created successfully.",
            data: populatedMember,
        });
    } catch (error) {
        console.error("Create Member Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message,
        });
    }
};
// ======================================
// Get All Members
// ======================================
const getMembers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";

        const query = {
            isDeleted: false,

            $or: [
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                { fullName: { $regex: search, $options: "i" } },
                { memberCode: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ],
        };

        if (req.user.role.name === "GymAdmin") {
            query.gym = req.user.gym._id;
        }

        if (req.user.role.name === "Trainer") {
            query.assignedTrainer = req.user._id;
        }

        const total = await Member.countDocuments(query);

        const members = await Member.find(query)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("membership", "membershipCode status")
            .select("-password")
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: members,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// ======================================
// Get Single Member
// ======================================
const getMember = async (req, res) => {
    try {
        let query = {
            _id: req.params.id,
            isDeleted: false,
        };

        if (req.user.role.name === "GymAdmin") {
            query.gym = req.user.gym._id;
        }

        if (req.user.role.name === "Trainer") {
            query.assignedTrainer = req.user._id;
        }

        const member = await Member.findOne(query)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership")
            .select("-password");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        res.json({
            success: true,
            data: member,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// ======================================
// Get Members By Gym
// ======================================
const getMembersByGym = async (req, res) => {
    try {

        const members = await Member.find({
            gym: req.params.gymId,
            isDeleted: false,
        })
            .populate("branch", "branchName")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("membership", "membershipCode")
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: members.length,
            data: members,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// ======================================
// Get Members By Branch
// ======================================
const getMembersByBranch = async (req, res) => {
    try {

        const members = await Member.find({
            branch: req.params.branchId,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("membership", "membershipCode")
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: members.length,
            data: members,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// ======================================
// Get Members By Trainer
// ======================================
const getMembersByTrainer = async (req, res) => {
    try {

        const members = await Member.find({
            assignedTrainer: req.params.trainerId,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("membership", "membershipCode")
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: members.length,
            data: members,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};
const updateMember = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            gender,
            dateOfBirth,
            profileImage,
            phone,
            alternatePhone,
            email,
            address,
            city,
            state,
            country,
            pincode,
            emergencyContactName,
            emergencyContactPhone,
            emergencyRelationship,
            gym,
            branch,
            assignedTrainer,
            membership,
            height,
            weight,
            bloodGroup,
            medicalConditions,
            allergies,
            fitnessGoal,
            notes,
        } = req.body;

        const member = await Member.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        // Validate Gym
        const selectedGym = gym || member.gym;

        const gymExists = await Gym.findById(selectedGym);
        if (
            req.user.role.name === "GymAdmin" &&
            req.user.gym._id.toString() !== selectedGym.toString()
        ) {
        
            return res.status(403).json({
                success:false,
                message:"Cannot move member to another gym.",
            });
        
        }

        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Validate Branch
        const selectedBranch = branch || member.branch;

        const branchExists = await Branch.findOne({
            _id: selectedBranch,
            gym: selectedGym,
        });

        if (!branchExists) {
            return res.status(404).json({
                success: false,
                message: "Branch not found for selected gym.",
            });
        }

        member.gym = selectedGym;
        member.branch = selectedBranch;

        // Validate Trainer
        if (assignedTrainer) {
            const trainerRole = await Role.findOne({
                name: "Trainer",
            });
            
            const trainerExists = await User.findOne({
                _id: assignedTrainer,
                role: trainerRole._id,
                status: "Active",
                isDeleted: false,
            });

            if (!trainerExists) {
                return res.status(404).json({
                    success: false,
                    message: "Trainer not found.",
                });
            }

            member.assignedTrainer = assignedTrainer;
        }

        // Duplicate Phone
        if (phone && phone !== member.phone) {
            const phoneExists = await Member.findOne({
                phone,
                _id: { $ne: member._id },
            });

            if (phoneExists) {
                return res.status(400).json({
                    success: false,
                    message: "Phone number already exists.",
                });
            }

            member.phone = phone;
        }

        // Duplicate Email
        if (email && email !== member.email) {
            const emailExists = await Member.findOne({
                email,
                _id: { $ne: member._id },
            });

            if (emailExists) {
                return res.status(400).json({
                    success: false,
                    message: "Email already exists.",
                });
            }

            member.email = email;
        }

        if (firstName !== undefined) member.firstName = firstName;
        if (lastName !== undefined) member.lastName = lastName;
        if (gender !== undefined) member.gender = gender;
        if (dateOfBirth !== undefined) member.dateOfBirth = dateOfBirth;
        if (profileImage !== undefined) member.profileImage = profileImage;
        if (alternatePhone !== undefined) member.alternatePhone = alternatePhone;

        if (address !== undefined) member.address = address;
        if (city !== undefined) member.city = city;
        if (state !== undefined) member.state = state;
        if (country !== undefined) member.country = country;
        if (pincode !== undefined) member.pincode = pincode;

        if (emergencyContactName !== undefined)
            member.emergencyContactName = emergencyContactName;

        if (emergencyContactPhone !== undefined)
            member.emergencyContactPhone = emergencyContactPhone;

        if (emergencyRelationship !== undefined)
            member.emergencyRelationship = emergencyRelationship;

        if (membership !== undefined)
            member.membership = membership;

        if (height !== undefined) member.height = height;
        if (weight !== undefined) member.weight = weight;
        if (bloodGroup !== undefined) member.bloodGroup = bloodGroup;
        if (medicalConditions !== undefined)
            member.medicalConditions = medicalConditions;

        if (allergies !== undefined)
            member.allergies = allergies;

        if (fitnessGoal !== undefined)
            member.fitnessGoal = fitnessGoal;

        if (notes !== undefined)
            member.notes = notes;

        member.updatedBy = req.user._id;

        await member.save();

        const updatedMember = await Member.findById(member._id)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership");

        res.json({
            success: true,
            message: "Member updated successfully.",
            data: updatedMember,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message,
        });
    }
};

// Update Member Status
const updateMemberStatus = async (req, res) => {
    try {

        const { status } = req.body;

        const allowed = [
            "Active",
            "Inactive",
            "Expired",
            "Suspended",
        ];

        if (!allowed.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status.",
            });
        }

        let query = {
            _id: req.params.id,
            isDeleted: false,
        };
        
        if (req.user.role.name === "GymAdmin") {
            query.gym = req.user.gym._id;
        }
        
        const member = await Member.findOne(query);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        member.status = status;

        member.updatedBy = req.user._id;

        await member.save();

        res.json({
            success: true,
            message: "Member status updated successfully.",
            data: member,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Reset Member Password
const resetMemberPassword = async (req, res) => {
    try {

        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: "Password is required.",
            });
        }

        let query = {
            _id: req.params.id,
            isDeleted: false,
        };
        
        if (req.user.role.name === "GymAdmin") {
            query.gym = req.user.gym._id;
        }
        
        const member = await Member.findOne(query);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        member.password = password;
        member.isFirstLogin = true;

        member.updatedBy = req.user._id;
        member.lastLogin = null;

        await member.save();

        res.json({
            success: true,
            message: "Password reset successfully.",
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Delete Member
const deleteMember = async (req, res) => {
    try {

        let query = {
            _id: req.params.id,
            isDeleted: false,
        };
        
        if (req.user.role.name === "GymAdmin") {
            query.gym = req.user.gym._id;
        }
        
        const member = await Member.findOne(query);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        member.isDeleted = true;
        member.updatedBy = req.user._id;

        await member.save();

        res.json({
            success: true,
            message: "Member deleted successfully.",
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};
module.exports = {
    createMember,
    getMembers,
    getMember,
    getMembersByGym,
    getMembersByBranch,
    getMembersByTrainer,
    updateMember,
    updateMemberStatus,
    resetMemberPassword,
    deleteMember,
};