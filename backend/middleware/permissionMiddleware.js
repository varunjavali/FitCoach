// middleware/permissionMiddleware.js

// =====================================================
// Permission Authorization Middleware
// =====================================================

const authorizePermission = (...requiredPermissions) => {
    return (req, res, next) => {
      try {
        // Authentication Check
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: "Authentication required.",
          });
        }
  
        // Permission Check
        if (
          !req.user.permissions ||
          !Array.isArray(req.user.permissions)
        ) {
          return res.status(403).json({
            success: false,
            message: "Permissions not found.",
          });
        }
  
        // Super Admin Bypass
        if (
          req.user.role &&
          req.user.role.name === "SuperAdmin"
        ) {
          return next();
        }
  
        // Check Permission
        const hasPermission = requiredPermissions.some(
          (permission) =>
            req.user.permissions.includes(permission)
        );
  
        if (!hasPermission) {
          return res.status(403).json({
            success: false,
            message:
              "You do not have permission to perform this action.",
            requiredPermissions,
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
  
  module.exports = authorizePermission;