const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const User = require("../models/user.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");

// Sign-up - Form Render && Sign-up
router
  .route("/signup")
  .get(userController.signupForm)
  .post(wrapAsync(userController.signupUser));

// Login - Form Render && Login
router
  .route("/login")
  .get(userController.loginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    wrapAsync(userController.loginUser),
  );
// Logout
router.get("/logout", userController.logoutUser);

module.exports = router;
