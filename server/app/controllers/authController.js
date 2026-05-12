const User = require("../models/user");
const Blog = require("../models/blogModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { UserValidation } = require("../utils/joiValidations");
const cloudinary = require("cloudinary").v2;
const fs = require("fs");

// REGISTER //
exports.signup = async (req, res) => {
  try {
    const { error, value } = UserValidation.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    const { name, email, password, role } = req.body;

    let imageUrl = "";
    let imagePublicId = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "blog_posts",
      });
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      profileImage: {
        url: imageUrl,
        profileImageId: imagePublicId,
      },
    });

    req.flash("success", "Registration successful - Please login.");
    res.redirect("/login");
  } catch (error) {
    req.flash("error", "Registration failed. Email might already exist.");
    res.redirect("/register");
  }
};

// LOGIN //
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/login");
    }

    // Generate JWT //
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

    req.session.user = user;

    req.flash("success", `Welcome back, ${user.name}!`);

    if (user.role === "Admin") return res.redirect("/admin/dashboard");
    res.redirect("/dashboard");
  } catch (error) {
    req.flash("error", "Login error occurred.");
    res.redirect("/login");
  }
};

// LOGOUT
exports.logout = (req, res) => {
  res.clearCookie("token");
  req.session.destroy();

  res.redirect("/login");
};

// USER DASHBOARD //
exports.userDashboard = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.session.user._id,
      isDeleted: false,
    });
    res.render("dashboard", { user: req.session.user, blogs });
  } catch (error) {
    res.redirect("/login");
  }
};

// ADMIN DASHBOARD //
exports.adminDashboard = async (req, res) => {
  try {
    const allBlogs = await Blog.find().populate("author", "name");
    const allUsers = await User.find({ _id: { $ne: req.session.user._id } });
    res.render("admin/dashboard", {
      user: req.session.user,
      blogs: allBlogs,
      users: allUsers,
    });
  } catch (error) {
    res.redirect("/dashboard");
  }
};
