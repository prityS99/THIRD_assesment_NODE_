const express = require("express");

const router = express.Router();

const {
  signup,
  login,
  logout,
  userDashboard,
  adminDashboard,
} = require("../controllers/authController");

const checkPermission = require("../middleware/checkPermission");

const roles = require("../config/roles.json");
const authCheck = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// REGISTER //

router.post("/register", upload.single("profileImage"), signup);

// LOGIN //

router.post("/login", login);

// LOGOUT //
router.get("/logout", authCheck, logout);

// USER DASHBOARD //
router.get("/dashboard",authCheck,checkPermission(roles.USER, roles.ADMIN),userDashboard,);

// ADMIN DASHBOARD //

router.get("/admin/dashboard",authCheck,checkPermission(roles.ADMIN),adminDashboard,
);

module.exports = router;
