if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// Basic connection setup with mongodb
const dbUrl = process.env.ATLASDB_URL;

// DB Session
const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", () => {
  console.log("ERROR in MONGO SESSION STORE", err);
});

// creating session & setting up session options with cookie
const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

//-----------------------------------------------------------------------------
// Authenticaion using passport
//-----------------------------------------------------------------------------
app.use(passport.initialize()); // initialize passport for each req.
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// app.get("/", (req, res) => {
//   res.send("This is root/home route");
// });

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// Creating Demo user to test passport
// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     email: "fakeuser@yahoo.com",
//     username: "fake-user"
//   });

//   let newUser = await User.register(fakeUser, "hellobhai");
//   console.log(newUser);
//   res.send(newUser);

// })

// Requiring Path/Routes
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const PORT = 8080;

// app configurations
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

main()
  .then(() => console.log("db connection successful"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
}

// transfer to listing route
app.use("/listings", listingRouter);

// transfer to review route
app.use("/listings/:id/reviews", reviewRouter);

// transfer root to user route
app.use("/", userRouter);

app.use((req, res) => {
  res.status(404).send("Page Not Found");
});

// Error handler (VERY LAST)
app.use((err, req, res, next) => {
  const { status = 500, message = "Something went wrong!" } = err;
  res.render("error.ejs", { status, message });
  // res.status(status).send(message);
});

app.listen(PORT, () => console.log("Server is listening on port:", PORT));
