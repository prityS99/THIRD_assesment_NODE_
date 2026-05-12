const Category = require("../models/category");
const { CategoryValidation } = require("../utils/joiValidations");



//  GET ALL CATEGORIES //
exports.getAllCategories = async (req, res) => {
  try {
    const { error, value } = CategoryValidation.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    const categories = await Category.find().populate(
      "createdBy",
      "name email",
    );

    
    if (req.xhr || req.headers.accept.indexOf("json") > -1) {
      return res.json(categories);
    }
    res.render("categories/index", { categories });
  } catch (error) {
    req.flash("error", "Error fetching categories.");
    res.redirect("back");
  }
};

// CREATE CATEGORY (Admin Only) //
exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      req.flash("error", "Category already exists.");
      return res.redirect("back");
    }

    await Category.create({
      name,
      createdBy: req.session.user._id,
    });

    req.flash("success", "Category created successfully!");
    res.redirect("/categories");
  } catch (error) {
    req.flash("error", "Failed to create category.");
    res.redirect("back");
  }
};

// EDIT (Admin Only) //
exports.updateCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true },
    );

    if (!updatedCategory) {
      req.flash("error", "Category not found.");
      return res.redirect("/categories");
    }

    req.flash("success", "Category updated successfully!");
    res.redirect("/categories");
  } catch (error) {
    req.flash("error", "Update failed.");
    res.redirect("back");
  }
};

// DELETE CATEGORY (Admin Only) //
exports.deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    req.flash("success", "Category deleted successfully.");
    res.redirect("/categories");
  } catch (error) {
    req.flash("error", "Failed to delete category.");
    res.redirect("back");
  }
};


