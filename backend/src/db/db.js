const mongoose = require("mongoose");

// Ek hi DB connection reuse karne ke liye (Vercel par zaroori hai)
let dbConnection = null;

const ConnectToDb = async () => {
  // Agar pehle se connected hai to dobara connect mat karo
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Agar connection already chal raha hai to usi ka wait karo
  if (!dbConnection) {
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
