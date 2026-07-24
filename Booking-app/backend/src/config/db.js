const mongoose = require("mongoose");

// Connect to MongoDB using the URI from .env
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not set.");
  }

  await mongoose.connect(uri);
  console.log("DB connected");
}

module.exports = connectDB;
