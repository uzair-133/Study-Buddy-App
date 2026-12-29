const mongoose = require("mongoose");

// Ek hi in-flight DB connection reuse karne ke liye (Vercel par zaroori hai)
let dbConnection = null;

// Agar Vercel idle hone par MongoDB disconnect ho jaye to cache reset kardo taake foran reconnect ho
mongoose.connection.on("disconnected", () => {
  dbConnection = null;
});

const ConnectToDb = async () => {
  // 1 = connected -> seedha reuse karo
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

    // Agar purana connection tut chuka hai (0 = disconnected) to naya connect start karo
    if (mongoose.connection.readyState !== 2 || !dbConnection) {
      dbConnection = mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
      });
    }

    try {
      await dbConnection;
      console.log("MongoDB connected");
      return mongoose.connection;
    } catch (err) {
      dbConnection = null; // Fail ho to next request par dobara try ho sake
      console.error("MongoDB connection error:", err.message);
      throw err;
    }
  };

  module.exports = ConnectToDb;
