const User = require("../models/user.js");

// Render Sign-up Form - Route Control
module.exports.signupForm = (req, res) => {
  res.render("./users/signup.ejs");
};

// SignUp User
module.exports.signupUser = async (req, res) => {
  try {
    let { username, email, password } = req.body;
    const newUser = new User({ email, username });
    let registeredUser = await User.register(newUser, password);
    console.log(registeredUser);

    // Login directly if user just signed up
    req.login(registeredUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Welcome to GhumooIndia");
      res.redirect("/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

// Render Login Form - Route Control
module.exports.loginForm = (req, res) => {
  res.render("./users/login.ejs");
};

// Login User
module.exports.loginUser = async (req, res) => {
  req.flash("success", "Welcome back to GhumooIndia, You are now logged in.");
  let redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};

// Logout User
module.exports.logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "You are now logged out.");
    res.redirect("/listings");
  });
  console.log(req.user); // will return null becoz user is logged out
};
