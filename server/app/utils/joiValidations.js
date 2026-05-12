const Joi = require("joi");

// REGISTER VALIDATION //

const UserValidation = Joi.object({
  name: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  about: Joi.string().allow(""),

  role: Joi.string().valid("user", "writer", "admin").optional(),
});

// BLOG //
const BlogValidation = Joi.object({
  title: Joi.string().min(5).max(100).required().messages({
    "string.empty": "Title cannot be empty",

  }),
  content: Joi.string().min(10).required().messages({
    "string.empty": "Content cannot be empty"
  }),

  coverImage: Joi.any().optional(),
});

// CATEGORY VALIDATION //

const CategoryValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(3).max(30).required().messages({
      "string.empty": "Category name is required",
    }),
  });

  return schema.validate(data, {
    abortEarly: false,
  });
};

module.exports = {
  UserValidation,
  BlogValidation,
  CategoryValidation,
};
