const User = require("../models/User");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const Role = require("../models/Role");

// ======================================
// Tenant Scope Helper
// ======================================
// Returns the authenticated user's gym id (mirrors `req.user.gym` shape used by authMiddleware).
const getAuthGymId = (req) => req.user.gym?._id || req.user.gym;

// Normalizes a Gym reference (ObjectId or populated document) to its string id.
const toGymId = (gymRef) => {
    if (!gymRef) return null;
    if (typeof gymRef === "object" && gymRef._id) return String(gymRef._id);
    return String(gymRef);
};

// Verifies an acting gym staff member is operating inside their own tenant.
// SuperAdmin bypasses this boundary only when explicitly authorized via RBAC on
// dedicated platform routes; operational gym routes remain tenant-scoped for all roles.
const assertGymScope = (req, targetGymId) => {
    const authGymId = toGymId(getAuthGymId(req));
    const targetGym = toGymId(targetGymId);

    if (!authGymId) {
        return {
            allowed: false,
            status: 403,
            message: "Gym context is required.",
        };
    }

    if (authGymId !== targetGym) {
        return {
            allowed: false,
            status: 403,
            message: "Cannot access resources from another gym.",
        };
    }

    return { allowed: true };
};

// Generate Employee ID
const generateEmployeeId = async (gymId) => {
    const gym = await Gym.findById(gymId);

    if (!gym) {
        throw new Error("Gym not found");
    }

    const count = await User.countDocuments({ gym: gymId });

    return `${gym.gymCode}-EMP${String(count + 1).padStart(4, "0")}`;
};

// Create User
const createUser = async (req, res) => {
    try {
        let {
            firstName,
            lastName,
            gender,
            dob,
            profileImage,
            email,
            phone,
            password,
            gym,
            branch,
            role,
            designation,
            joiningDate,
            salary,
        } = req.body;

        // Validate Role
        const roleExists = await Role.findById(role);

        if (!roleExists) {
            return res.status(404).json({
                success: false,
                message: "Role not found.",
            });
        }

        // Validation
        if (
            !firstName ||
            !email ||
            !phone ||
            !password ||
            !gym ||
            !branch ||
            !role
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields.",
            });
        }

        // Tenant isolation: gym staff may only create employees inside their own gym.
        const authGymId = toGymId(getAuthGymId(req));
        const scope = assertGymScope(req, gym);
        if (!scope.allowed || !authGymId) {
            return res.status(scope.status || 403).json({
                success: false,
                message: scope.message || "Gym context is required.",
            });
        }

        // Ignore body-supplied gym; always use the authenticated gym.
        gym = authGymId;

        // If no branch provided, default to the authenticated user's branch.
        if (!branch) {
            branch = req.user.branch;
        }

        // Check Gym
        const gymExists = await Gym.findById(authGymId);

        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Check Branch: must belong to the authenticated user's gym.
        const branchExists = await Branch.findOne({
            _id: branch,
            gym: authGymId,
        });

        if (!branchExists) {
            return res.status(404).json({
                success: false,
                message: "Branch not found.",
            });
        }

        // Check Email
        const emailExists = await User.findOne({ email });

        if (emailExists) {
            return res.status(400).json({
                success: false,
                message: "Email already exists.",
            });
        }

        // Check Phone
        const phoneExists = await User.findOne({ phone });

        if (phoneExists) {
            return res.status(400).json({
                success: false,
                message: "Phone number already exists.",
            });
        }

        // Create User
        const user = new User({
            firstName,
            lastName,
            gender,
            dob,
            profileImage,
            email,
            phone,
            password,
            gym,
            branch,
            role,

            employeeId: await generateEmployeeId(gym),

            designation,
            joiningDate,
            salary,

            createdBy: req.user._id,
        }); await user.save();

        res.status(201).json({
            success: true,
            message: "User created successfully.",
            data: user,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};
// Get All Users
const getUsers = async (req, res) => {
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
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { employeeId: { $regex: search, $options: "i" } },
            ],
        };

        // Tenant isolation: every gym staff member is scoped to the authenticated user's gym.
        const authGymId = req.user.gym?._id || req.user.gym;
        if (authGymId) {
            query.gym = authGymId;
        }

        const total = await User.countDocuments(query);

        const users = await User.find(query)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .select("-password")
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: users,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Get Single User
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Tenant isolation
        const scope = assertGymScope(req, user.gym);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Get Users By Gym
const getUsersByGym = async (req, res) => {
    try {
        // Tenant isolation: never trust path-supplied gymId.
        // The authenticated user may only list users from their own gym.
        const scope = assertGymScope(req, req.params.gymId);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        const users = await User.find({
            gym: req.params.gymId,
            isDeleted: false,
        })
            .populate("branch", "branchName")
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: users.length,
            data: users,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Get Users By Branch
const getUsersByBranch = async (req, res) => {
    try {
        // Tenant isolation: the branch must belong to the authenticated user's gym.
        const authGymId = toGymId(getAuthGymId(req));

        if (!authGymId) {
            return res.status(403).json({
                success: false,
                message: "Gym context is required.",
            });
        }

        const branch = await Branch.findOne({
            _id: req.params.branchId,
            gym: authGymId,
        });

        if (!branch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found.",
            });
        }

        const users = await User.find({
            branch: req.params.branchId,
            isDeleted: false,
        })
            .populate("gym", "gymName")
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: users.length,
            data: users,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};
// Update User
const updateUser = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            gender,
            dob,
            profileImage,
            phone,
            gym,
            branch,
            role,
            designation,
            joiningDate,
            salary,
        } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Tenant isolation: gym staff may only update employees inside their own gym.
        const scope = assertGymScope(req, user.gym);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        // Tenant isolation: gym ownership is immutable.
        // Never allow a client to reassign an employee to another gym via request body.
        if (gym !== undefined && toGymId(gym) !== toGymId(user.gym)) {
            return res.status(403).json({
                success: false,
                message: "Cannot move employee to another gym.",
            });
        }

        // Branch may change, but must belong to the authenticated user's own gym.
        const selectedBranch = branch || user.branch;

        // Validate Branch belongs to the authenticated user's gym
        const authGymId = toGymId(getAuthGymId(req));
        const branchExists = await Branch.findOne({
            _id: selectedBranch,
            gym: authGymId,
        });

        if (!branchExists) {
            return res.status(400).json({
                success: false,
                message: "Branch does not belong to your gym.",
            });
        }

        // Gym stays immutable; only branch may be updated.
        user.branch = selectedBranch;

        // Validate Role
        if (role) {
            const roleExists = await Role.findById(role);

            if (!roleExists) {
                return res.status(404).json({
                    success: false,
                    message: "Role not found.",
                });
            }

            user.role = role;
        }

        // Check duplicate phone
        if (phone && phone !== user.phone) {
            const phoneExists = await User.findOne({
                phone,
                _id: { $ne: user._id },
            });

            if (phoneExists) {
                return res.status(400).json({
                    success: false,
                    message: "Phone number already exists.",
                });
            }

            user.phone = phone;
        }

        // Update other fields
        if (firstName !== undefined) user.firstName = firstName;
        if (lastName !== undefined) user.lastName = lastName;
        if (gender !== undefined) user.gender = gender;
        if (dob !== undefined) user.dob = dob;
        if (profileImage !== undefined) user.profileImage = profileImage;
        if (designation !== undefined) user.designation = designation;
        if (joiningDate !== undefined) user.joiningDate = joiningDate;
        if (salary !== undefined) user.salary = salary;

        await user.save();

        const updatedUser = await User.findById(user._id)
            .populate("gym", "gymName gymCode")
            .populate("branch", "branchName branchCode")
            .populate("role", "name permissions")
            .select("-password");

        res.json({
            success: true,
            message: "User updated successfully.",
            data: updatedUser,
        });
    } catch (error) {
        console.error("Update User Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message,
        });
    }
};

// Update User Status
const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowed = ["Active", "Inactive", "Suspended"];

        if (!allowed.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status.",
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Tenant isolation
        const scope = assertGymScope(req, user.gym);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        user.status = status;

        await user.save();

        res.json({
            success: true,
            message: "User status updated successfully.",
            data: user,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: "Password is required.",
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Tenant isolation
        const scope = assertGymScope(req, user.gym);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        user.password = password;
        user.isFirstLogin = true;

        await user.save();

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

// Delete User
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        // Tenant isolation
        const scope = assertGymScope(req, user.gym);
        if (!scope.allowed) {
            return res.status(scope.status).json({
                success: false,
                message: scope.message,
            });
        }

        await user.deleteOne();

        res.json({
            success: true,
            message: "User deleted successfully.",
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error",
        });
    }
};
// Get Trainers (users with Trainer role)
const getTrainers = async (req, res) => {
    try {
        // Tenant isolation: scope to the authenticated user's gym.
        const authGymId = req.user.gym?._id || req.user.gym;

        const trainerRole = await Role.findOne({ name: "Trainer" });
        if (!trainerRole) {
            return res.status(404).json({
                success: false,
                message: "Trainer role not found.",
            });
        }

        const query = {
            isDeleted: false,
            role: trainerRole._id,
            status: "Active",
        };

        if (authGymId) {
            query.gym = authGymId;
        }

        const trainers = await User.find(query)
            .select("firstName lastName fullName email phone employeeId")
            .sort({ firstName: 1 });

        res.json({
            success: true,
            data: trainers,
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
    createUser,
    getUsers,
    getUser,
    getUsersByGym,
    getUsersByBranch,
    getTrainers,
    updateUser,
    updateUserStatus,
    resetPassword,
    deleteUser,
};
