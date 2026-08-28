// middleware/roleMiddleware.js

// =====================================================
// Role Authorization Middleware
// =====================================================

const authorizeRoles = (...allowedRoles) => {
    return async (req, res, next) => {
      try {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: "Authentication required.",
          });
        }
  
        if (!req.user.role) {
          return res.status(403).json({
            success: false,
            message: "Role not assigned.",
          });
        }
  
        const userRole = req.user.role.name;
  
        if (!allowedRoles.includes(userRole)) {
          return res.status(403).json({
            success: false,
            message: "You are not authorized to perform this action.",
          });
        }
  
        next();
  
      } catch (error) {
  
        console.error(error);
  
        return res.status(500).json({
          success: false,
          message: error.message,
        });
  
      }
    };
  };
  
  module.exports = authorizeRoles;