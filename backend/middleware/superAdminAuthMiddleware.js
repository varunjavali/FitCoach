const jwt = require("jsonwebtoken");

const SuperAdmin = require("../models/SuperAdmin");

const superAdminAuthMiddleware = async (req, res, next) => {
  try {
    let token;

    // Check Authorization Header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // No Token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    // Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find Super Admin
    const admin = await SuperAdmin.findById(decoded.id).select("-password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid token.",
      });
    }

    // Check Account Status
    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is disabled.",
      });
    }

    // Attach admin to request
    req.admin = admin;

    next();
  } catch (error) {
    console.error("Super Admin Auth Error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized access.",
    });
  }
};

module.exports = superAdminAuthMiddleware;