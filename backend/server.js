require("dotenv").config();
const { validateEnv } = require("./src/config/env");

validateEnv();

const app = require("./src/app");
const ConnectToDb = require("./src/db/db");

const PORT = process.env.PORT || 3000;

// Local dev server (Vercel uses api/index.js in production)
if (!process.env.VERCEL) {
  ConnectToDb()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error("Failed to start server:", err.message || err);
      process.exit(1);
    });
}

module.exports = app;
