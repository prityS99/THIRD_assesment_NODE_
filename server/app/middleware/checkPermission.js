const roles = require("../config/roles.json");

const checkPermission = (...allowedRoles) => {
  return (req, res, next) => {
    const user = req.session.user;

    if (!user || !user.role) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: User role not identified",
      });
    }

    // Convert everything to lowercase to ensure a match
    const userRole = user.role.toLowerCase();
    const rolesToMatch = allowedRoles.map(role => role.toLowerCase());

    if (!rolesToMatch.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Allowed roles: ${allowedRoles.join(", ")}`,
      });
    }

    next();
  };
};

module.exports = checkPermission;







// const roles = require("../config/roles.json");

// const checkPermission = (...allowedRoles) => {
//   return (req, res, next) => {
//     try {

//       if (!req.user || !req.user.role) {
//         return res.status(403).json({
//           success: false,
//           message: "Forbidden: User role not identified",
//         });
//       }

//       if (!allowedRoles.includes(req.user.role)) {
//         return res.status(403).json({
//           success: false,
//           message: `Access denied. Allowed roles: ${allowedRoles.join(", ")}`,
//         });
//       }

//       next();
//     } catch (error) {
//       return res.status(500).json({
//         success: false,
//         message: "Server error in role authorization",
//         error: error.message,
//       });
//     }
//   };
// };

// module.exports = checkPermission;
