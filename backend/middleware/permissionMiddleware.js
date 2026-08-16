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

      // NOTE: No SuperAdmin bypass here by design (FitCoach ERP Constitution §15).
      // The platform Super Admin operates through the dedicated SuperAdmin collection
      // and `superAdminAuthMiddleware`; it must NOT automatically inherit gym
      // operational permissions. Operational gym routes always require the explicit
      // seeded permission for the acting user's role.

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