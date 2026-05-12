require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const port = 3008;
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const DatabaseConnection = require("./app/config/dbcon");

DatabaseConnection();

// ROUTES //
const authRoutes = require("./app/routes/authRoute");
const blogRoutes = require("./app/routes/blogRoutes");
const categoryRoutes = require("./app/routes/categoryRoutes");
const pageRoutes = require("./app/routes/pageRoutes");

// EJS SETUP //
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MIDDLEWARES //
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net"],
        "style-src": ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net", "cdnjs.cloudflare.com"],
        "img-src": ["'self'", "data:", "res.cloudinary.com", "via.placeholder.com", "images.unsplash.com"],
        "font-src": ["'self'", "cdnjs.cloudflare.com"],
      },
    },
  })
);
app.use(cookieParser());

// STATIC FILES //
app.use(express.static(path.join(__dirname, "public")));

// SESSION //
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);


// FLASH //
app.use(flash());

// GLOBAL LOCALS //
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.session.user || null;
  next();
});

// APP ROUTES //
app.use("/auth", authRoutes);
app.use("/blogs", blogRoutes);
app.use("/categories", categoryRoutes);
app.use("/", pageRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});