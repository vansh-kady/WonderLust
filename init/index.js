const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

// Basic connection setup with mongodb
const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

main()
  .then(() => console.log("connection successful"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((data) => ({
    ...data,
    owner: "69da61ab22a647477245d7c9",
  }));
  await Listing.insertMany(initData.data);
  console.log("Data was saved successfully.");
};

initDB();
