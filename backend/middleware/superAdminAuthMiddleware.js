const jwt = require("jsonwebtoken");

const superAdminAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Authorization token required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "superAdmin") {
      return res.status(403).json({
        message: "Only Super Admins can access this resource",
      });
    }

    const SuperAdmin = require("../models/SuperAdmin");
    const superAdmin = await SuperAdmin.findById(decoded.id);

    if (!superAdmin || !superAdmin.isActive) {
      return res.status(401).json({
        message: "Super Admin not found or inactive",
      });
    }

    req.superAdmin = superAdmin;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Token expired",
      });
    }
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

module.exports = superAdminAuthMiddleware;
