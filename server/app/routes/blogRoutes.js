const express = require("express");

const router = express.Router();

const {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");
const authCheck = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");


// GET ALL BLOGS
router.get("/",getAllBlogs);

// GET SINGLE BLOG
router.get("/:id",getBlogById);

// CREATE BLOG
router.post("/create",authCheck,upload.single("coverImage"),createBlog);

// UPDATE BLOG
router.put("/update/:id",authCheck,upload.single("coverImage"),updateBlog);

// DELETE BLOG
router.delete( "/delete/:id",authCheck,deleteBlog);


module.exports = router;