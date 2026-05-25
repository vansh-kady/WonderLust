const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const { listingSchema, reviewSchema } = require("./schema"); // server side validation using "Joi"
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn = (req, res, next) => {

  // console.log(req.path, "--", req.originalUrl);  
  
  if (!req.isAuthenticated()) {

    // if user is not logged-in we need to save OrgUrl that user were trying to access w/o login
    req.session.redirectUrl = req.originalUrl;

    req.flash("error", "Login is required to add a listing.");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if(req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;

  let listing = await Listing.findById(id);

  if(!listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You don't have permission to edit/delete this listing.");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

// Listing Validation using "Joi"
module.exports.validateListing = (req, res, next) => {
  // Schema validations
  let { error } = listingSchema.validate(req.body);
  console.log(error);

  if (error) {
    throw new ExpressError(400, error);
  } else {
    next();
  }
};


// Review Validation using "Joi"
module.exports.validateReview = (req, res, next) => {
  // Schema validations
  let { error } = reviewSchema.validate(req.body);
  console.log(error);

  if(error) {
    throw new ExpressError(400, error);
  } else {
    next();
  }
};

// Check for review author
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  
  let review = await Review.findById(reviewId);

  if(!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You don't have permission to delete this review.");
    return res.redirect(`/listings/${id}`);
  }

  next();
} 