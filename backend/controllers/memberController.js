const bcrypt = require("bcryptjs");

const Member = require("../models/Member");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const User = require("../models/User");
const Role = require("../models/Role");
const MembershipPlan = require("../models/MembershipPlan");
const Membership = require("../models/membership");
const { getAuthGymId, toGymId, assertGymScope, assertBranchScope } = require("../utils/authHelpers");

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
        let {
            firstName,
            lastName,
            fullName,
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
            bankDetails,
            membershipPlanId,
            paidAmount,
        } = req.body;

        // Tenant isolation: the authenticated user's gym is the ONLY allowed tenant.
        // Never trust body-supplied gymId/branchId to determine the tenant.
        const authGymId = toGymId(getAuthGymId(req));

        if (!authGymId) {
            return res.status(403).json({
                success: false,
                message: "Gym context is required.",
            });
        }

        // Ignore any body-supplied gym; always use the authenticated gym.
        gym = authGymId;

        if (!branch) {
            const firstBranch = await Branch.findOne({ gym: authGymId });
            branch = firstBranch ? firstBranch._id : req.user.branch;
        }

        if (!password) {
            password = "FitCoach@123";
        }

        if (!firstName && fullName) {
            const parts = fullName.trim().split(" ");
            firstName = parts[0];
            lastName = parts.slice(1).join(" ") || "";
        }

        if (!firstName || !phone) {
            return res.status(400).json({
                success: false,
                message:
                    "First Name, Phone, and Gym are required.",
            });
        }

        const gymExists = await Gym.findById(authGymId);
        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Branch Validation: branch must belong to the authenticated user's gym.
        const branchScope = await assertBranchScope(req, branch);
        if (!branchScope.allowed) {
            return res.status(branchScope.status).json({
                success: false,
                message: branchScope.message,
            });
        }

        branch = branchScope.branch._id;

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
        const phoneExists = await Member.findOne({
            phone,
            isDeleted: false,
        });

        if (phoneExists) {
            return res.status(400).json({
                success: false,
                message: "Phone number already exists.",
            });
        }

        // Email Validation
        if (email) {
            const emailExists = await Member.findOne({
                email,
                isDeleted: false,
            });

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

            bankDetails,

            createdBy: req.user._id,
        });

        await member.save();

        const populatedMember = await Member.findById(member._id)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId");

        // If a membership plan was selected, create the membership record
        if (membershipPlanId) {
            const plan = await MembershipPlan.findById(membershipPlanId);
            if (plan && String(plan.gym) === String(authGymId)) {
                const gymRecord = await Gym.findById(authGymId);
                const count = await Membership.countDocuments({ gym: authGymId });
                const membershipNumber = `${gymRecord?.gymCode || 'MEM'}-${String(count + 1).padStart(5, "0")}`;
                
                const startDate = new Date();
                const endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + plan.durationInDays);
                
                const totalAmount = plan.price + plan.admissionFee + plan.tax;
                const paid = paidAmount ? Number(paidAmount) : 0;
                
                const membership = new Membership({
                    gym: authGymId,
                    branch: member.branch,
                    member: member._id,
                    membershipPlan: plan._id,
                    membershipNumber,
                    startDate,
                    endDate,
                    durationInDays: plan.durationInDays,
                    admissionFee: plan.admissionFee,
                    membershipFee: plan.price,
                    tax: plan.tax,
                    totalAmount,
                    paidAmount: paid,
                    paymentStatus: paid >= totalAmount ? "Paid" : paid > 0 ? "Partial" : "Pending",
                    status: "Active",
                    createdBy: req.user._id,
                });
                
                await membership.save();
            }
        }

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

        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user?.gym?._id || req.user?.gym;
        if (authGymId) {
            query.gym = authGymId;
        }

        if (req.user.role.name === "Trainer") {
            query.assignedTrainer = req.user._id;
        }

        const total = await Member.countDocuments(query);

        const members = await Member.find(query)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership", "membershipNumber status")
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

        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user?.gym?._id || req.user?.gym;
        if (authGymId) {
            query.gym = authGymId;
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
        // Tenant isolation: never trust path-supplied gymId.
        // The authenticated user may only list members from their own gym.
        const scope = assertGymScope(req, req.params.gymId);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        const members = await Member.find({
            gym: req.params.gymId,
            isDeleted: false,
        })
            .populate("branch", "branchName")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership", "membershipNumber status")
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
        // Tenant isolation: the branch must belong to the authenticated user's gym.
        const branchScope = await assertBranchScope(req, req.params.branchId);
        if (!branchScope.allowed) {
            return res.status(branchScope.status).json({
                success: false,
                message: branchScope.message,
            });
        }

        const members = await Member.find({
            branch: req.params.branchId,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership", "membershipNumber status")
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
        // Tenant isolation: the trainer must belong to the authenticated user's gym.
        const trainer = await User.findOne({
            _id: req.params.trainerId,
            isDeleted: false,
        }).select("-password");

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: "Trainer not found.",
            });
        }

        const trainerGymId = toGymId(trainer.gym);
        const scope = assertGymScope(req, trainerGymId);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        // Also enforce branch-level access for Branch Managers / Trainers
        const authGymId = toGymId(getAuthGymId(req));
        const query = {
            assignedTrainer: req.params.trainerId,
            gym: authGymId,
            isDeleted: false,
        };

        const members = await Member.find(query)
            .populate("gym", "gymName")
            .populate("branch", "branchName")
            .populate("currentMembership", "membershipNumber status")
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

        // Tenant isolation: gym ownership is immutable — never allow a client to reassign the tenant.
        const authGymId = toGymId(getAuthGymId(req));

        if (!authGymId) {
            return res.status(403).json({
                success: false,
                message: "Gym context is required.",
            });
        }

        const memberGymId = toGymId(member.gym);

        if (memberGymId !== authGymId) {
            return res.status(403).json({
                success: false,
                message: "Cannot access resources from another gym.",
            });
        }

        // Gym is immutable; only branch may change and it must belong to the authenticated user's gym.
        const selectedBranch = branch || member.branch;

        const branchScope = await assertBranchScope(req, selectedBranch);
        if (!branchScope.allowed) {
            return res.status(branchScope.status).json({
                success: false,
                message: branchScope.message,
            });
        }

        member.gym = authGymId;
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

        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user?.gym?._id || req.user?.gym;
        if (authGymId) {
            query.gym = authGymId;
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

        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user?.gym?._id || req.user?.gym;
        if (authGymId) {
            query.gym = authGymId;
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

        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user?.gym?._id || req.user?.gym;
        if (authGymId) {
            query.gym = authGymId;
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