const User = require("../models/User");
const Gym = require("../models/Gym");
const Branch = require("../models/Branch");
const Role = require("../models/Role");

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
    const roleExists = await Role.findById(role);

    if (!roleExists) {
        return res.status(404).json({
            success: false,
            message: "Role not found.",
        });
    }
    try {
        const {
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

        // Check Gym
        const gymExists = await Gym.findById(gym);

        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Check Branch
        const branchExists = await Branch.findOne({
            _id: branch,
            gym: gym,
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

            createdBy: req.admin._id,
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
            $or: [
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { employeeId: { $regex: search, $options: "i" } },
            ],
        };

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
        const users = await User.find({
            gym: req.params.gymId,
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
        const users = await User.find({
            branch: req.params.branchId,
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

        // Final Gym & Branch values
        const selectedGym = gym || user.gym;
        const selectedBranch = branch || user.branch;

        // Validate Gym
        const gymExists = await Gym.findById(selectedGym);

        if (!gymExists) {
            return res.status(404).json({
                success: false,
                message: "Gym not found.",
            });
        }

        // Validate Branch belongs to Gym
        const branchExists = await Branch.findOne({
            _id: selectedBranch,
            gym: selectedGym,
        });

        if (!branchExists) {
            return res.status(400).json({
                success: false,
                message: "Branch does not belong to the selected gym.",
            });
        }

        user.gym = selectedGym;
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
module.exports = {
    createUser,
    getUsers,
    getUser,
    getUsersByGym,
    getUsersByBranch,
    updateUser,
    updateUserStatus,
    resetPassword,
    deleteUser,
};