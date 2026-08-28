const jwt = require("jsonwebtoken");
const Gym = require("../models/Gym");
const GymStaff = require("../models/GymStaff");

const gymAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Invalid token format." });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "gymAdmin") {
      return res.status(403).json({ message: "Access denied. Gym Admin role required." });
    }

    const gym = await Gym.findById(decoded.id).select("-password");

    if (!gym) {
      return res.status(401).json({ message: "Gym not found." });
    }

    if (!gym.isActive) {
      return res.status(403).json({ message: "Gym account is deactivated." });
    }

    req.gym = gym;

    // Attach permissions
    if (decoded.isStaff && decoded.staffId) {
      const staff = await GymStaff.findOne({ _id: decoded.staffId, gym: gym._id });
      if (!staff || !staff.isActive) {
        return res.status(403).json({ message: "Staff account is inactive or disabled." });
      }
      req.staff = staff;
      req.permissions = staff.permissions;
    } else {
      // Primary Gym Owner has full permissions by default
      req.permissions = {
        manageClients: true,
        manageTrainers: true,
        managePayments: true,
        manageMemberships: true,
        manageStaff: true,
      };
    }

    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Invalid or expired token." });
  }
};

module.exports = gymAuthMiddleware;
