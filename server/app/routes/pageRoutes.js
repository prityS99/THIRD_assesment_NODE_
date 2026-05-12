const express = require("express");
const router = express.Router();
const authCheck = require("../middleware/authMiddleware");
const checkPermission = require("../middleware/checkPermission");
const roles = require("../config/roles.json");
const Blog = require("../models/blogModel");

// Login Page
router.get("/login", (req, res) => {
  res.render("login");
});

router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find({ isDeleted: false }).sort({ createdAt: -1 });

    res.render("home", {
      blogs: blogs
    });
  } catch (error) {
    console.error(error);
    res.render("home", {
      blogs: []
    });
  }
});
// Register Page
router.get("/register", (req, res) => {
  res.render("register");
});

// User Dashboard
// Update the dashboard route
router.get("/dashboard", authCheck, async (req, res) => {
  try {
    // Find blogs belonging to the logged-in user
    const blogs = await Blog.find({
      author: req.session.user._id,
      isDeleted: false,
    });

    // Pass BOTH user and blogs to the view
    res.render("dashboard", {
      user: req.session.user,
      blogs: blogs, 
    });
  } catch (error) {
    console.error(error);
    res.redirect("/login");
  }
});


// Blog Create Page
router.get("/blogs/create", authCheck, (req, res) => {
  res.render("blogs/create");
});

// Inside app/routes/pageRoutes.js

router.get("/categories/new", authCheck, checkPermission(roles.ADMIN), (req, res) => {
  res.render("categories/create"); 
});

// --- ADMIN  ---

router.get(
  "/admin/dashboard",
  authCheck,
  checkPermission(roles.ADMIN),
  (req, res) => {
    res.render("admin/dashboard", { user: req.session.user });
  },
);

module.exports = router;
