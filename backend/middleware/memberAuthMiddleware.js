const jwt = require("jsonwebtoken");

const Member = require("../models/Member");

// =====================================================
// Member Authentication Middleware
// =====================================================

const memberAuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token missing.",
            });
        }

        const token = authHeader.split(" ")[1];

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token.",
            });
        }

        // Ensure this is a member token
        if (decoded.type !== "member") {
            return res.status(401).json({
                success: false,
                message: "Invalid token type for member access.",
            });
        }

        const member = await Member.findOne({
            _id: decoded.id,
            isDeleted: false,
        })
            .populate("gym")
            .populate("branch")
            .populate("assignedTrainer", "fullName employeeId")
            .populate("currentMembership");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found.",
            });
        }

        if (member.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: `Account is ${member.status}.`,
            });
        }

        req.member = {
            _id: member._id,
            memberCode: member.memberCode,
            firstName: member.firstName,
            lastName: member.lastName,
            fullName: member.fullName,
            email: member.email,
            phone: member.phone,
            profileImage: member.profileImage,
            gym: member.gym,
            branch: member.branch,
            assignedTrainer: member.assignedTrainer,
            currentMembership: member.currentMembership,
            status: member.status,
            fitnessGoal: member.fitnessGoal,
            height: member.height,
            weight: member.weight,
            bmi: member.bmi,
        };

        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = memberAuthMiddleware;