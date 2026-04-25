const mongoose = require("mongoose");
console.log("MONGO URI:", process.env.MONGODB_URI);
async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required in environment variables");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully");
}

module.exports = {
  connectDatabase,
};
