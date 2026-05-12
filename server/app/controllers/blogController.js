const Blog = require("../models/blogModel");
const cloudinary = require("cloudinary").v2;
const { BlogValidation } = require("../utils/joiValidations");
const fs = require("fs");

// CREATE BLOG //
exports.createBlog = async (req, res) => {
  try {
    const { error, value } = BlogValidation.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    let imageUrl = "";
    let imagePublicId = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "blog_posts",
      });

      imageUrl = result.secure_url;
      imagePublicId = result.public_id;

      // Remove file from local uploads folder
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }
    // Inside createBlog controller
    await Blog.create({
      title: req.body.title,
      content: req.body.content,
      coverImage: {
        url: imageUrl,
        coverImageId: imagePublicId, // Match the schema key name
      },
      author: req.session.user._id,
    });

    req.flash("success", "Blog created successfully!");
    res.redirect("/dashboard");
  } catch (error) {
    req.flash("error", "Failed to create blog.");
    res.redirect("/blogs/create");
  }
};

// GET ALL BLOGS //
exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isDeleted: false }).populate(
      "author",
      "name",
    );
    res.render("blogs/list", { blogs });
  } catch (error) {
    res.status(500).send("Server Error");
  }
};

// GET SINGLE BLOG //
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate("author", "name");
    if (!blog) return res.status(404).render("404");
    res.render("blogs/view", { blog });
  } catch (error) {
    res.status(500).send("Server Error");
  }
};

// UPDATE BLOG (Author only) //
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (
      blog.author.toString() !== req.session.user._id &&
      req.session.user.role !== "Admin"
    ) {
      req.flash("error", "Unauthorized");
      return res.redirect("/blogs");
    }

    let updateData = {
      title: req.body.title,
      content: req.body.content,
    };

    if (req.file) {
      // Delete old image from Cloudinary if it exists
      if (blog.imagePublicId) {
        await cloudinary.uploader.destroy(blog.imagePublicId);
      }

      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "blog_posts",
      });

      updateData.image = result.secure_url;
      updateData.imagePublicId = result.public_id;

      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    }

    await Blog.findByIdAndUpdate(req.params.id, updateData);
    req.flash("success", "Blog updated!");
    res.redirect(`/blogs/${req.params.id}`);
  } catch (error) {
    req.flash("error", "Update failed.");
    res.redirect("back");
  }
};

//  DELETE BLOG //
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    const isAdmin = req.session.user.role === "Admin";
    const isAuthor = blog.author.toString() === req.session.user._id;

    if (!isAuthor && !isAdmin) {
      req.flash("error", "Unauthorized access");
      return res.redirect("/blogs");
    }

    if (isAdmin) {
      // Admin: Hard Delete + Remove from Cloudinary
      if (blog.imagePublicId) {
        await cloudinary.uploader.destroy(blog.imagePublicId);
      }
      await Blog.findByIdAndDelete(req.params.id);
      req.flash("success", "Blog permanently deleted by Admin.");
    } else {
      // SOFT DELETE //
      blog.isDeleted = true;
      await blog.save();
      req.flash("success", "Blog moved to trash (Soft Deleted).");
    }

    res.redirect("/dashboard");
  } catch (error) {
    req.flash("error", "Deletion failed.");
    res.redirect("/dashboard");
  }
};
