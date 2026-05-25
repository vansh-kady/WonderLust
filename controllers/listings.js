const Listing = require("../models/listing.js");

// Index Route Control
module.exports.index = async (req, res) => {
  let allListings = await Listing.find({});
  res.render("./listings/index.ejs", { allListings });
};

// Create Listing - Form Serve Route Control
module.exports.createForm = (req, res) => {
  console.log(req.user);
  res.render("./listings/new.ejs");
};

// Show specific Listing Route Control
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you are trying to access doesn't exists.");
    // res.redirect("/listings");
  }
  console.log(listing);
  res.render("./listings/show.ejs", { listing });
};

// Create Listing - Route Control
module.exports.createListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;
  console.log(req.file);

  const newListing = new Listing(req.body.listing);

  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  await newListing.save();

  req.flash("success", "New Listing Created");
  res.redirect("/listings");
};

// Update specific Listing - form serve Route Control
module.exports.updateForm = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you are trying to access doesn't exists.");
    // res.redirect("/listings");
  }
  let listingUrl = listing.image.url;
  listingUrl = listingUrl.replace("/upload", "/upload/h_200,w_300");

  res.render("./listings/edit.ejs", { listing, listingUrl });
};

// Update specific Listing - Route Control
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if (typeof req.file !== "undefined") {
    // get file from request
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    listing.save();
  }

  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

// Delete Listing Route Control
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id, {});

  console.log(deletedListing);

  req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};
