const { validateEnv } = require("../src/config/env");
validateEnv();

const app = require("../src/app");
const ConnectToDb = require("../src/db/db");

ConnectToDb().catch((err) => {
  console.error("Vercel cold-start MongoDB connection error:", err.message || err);
});

module.exports = app;
