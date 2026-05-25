const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

// Create/Post new Review - Route Control
module.exports.postReview = async (req, res) => {
  // first --> find the listing
  let listing = await Listing.findById(req.params.id);

  // second --> create new review
  let newReview = new Review(req.body.review);
  newReview.author = req.user._id;

  // third --> add review's objectId in its respective Listing
  listing.reviews.push(newReview);

  await newReview.save().then((err) => console.log(err));
  await listing.save().then((err) => console.log(err));

  req.flash("success", "New Review Created");

  // console.log("new review saved");
  res.redirect(`/listings/${listing._id}`);
};

// Destroy/Delete Review - Route Control
module.exports.deleteReview = async (req, res) => {
  let { id, reviewId } = req.params;

  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);

  req.flash("success", "Review Deleted");
  res.redirect(`/listings/${id}`);
};
