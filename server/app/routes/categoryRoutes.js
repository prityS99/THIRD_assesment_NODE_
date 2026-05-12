const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const authCheck = require("../middleware/authMiddleware");
const checkPermission = require("../middleware/checkPermission");
const roles = require("../config/roles.json");

// All //
router.use(authCheck);

// List Categories
router.get("/", categoryController.getAllCategories);

// Create //
router.post("/create", checkPermission("ADMIN"), categoryController.createCategory);

// Update //
router.post("/update/:id", checkPermission(roles.ADMIN), categoryController.updateCategory);
router.post("/delete/:id", checkPermission(roles.ADMIN), categoryController.deleteCategory);

module.exports = router;