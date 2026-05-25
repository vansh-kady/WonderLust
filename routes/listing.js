const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js"); // listing model
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// 1.Index route --> /listings --> show all listings
// && 3.ii) create new route --> after form submission save to DB & redirect to /listings
router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    validateListing,
    upload.single("listing[image]"),
    wrapAsync(listingController.createListing),
  );

// 3.Create route --> 2 parts
// i) /listings/new --> form serve
router.get("/new", isLoggedIn, listingController.createForm);

// 2.Show route --> /listings/:id --> show specific listing &&
// ii) /listing/:id --> save changes after form submission and redirect back to index page &&
// 5.Destroy route --> Delete req
router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing),
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

// 4.Update route --> 2 parts
// i) /listings/:id/edit --> form serve
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.updateForm),
);

module.exports = router;
