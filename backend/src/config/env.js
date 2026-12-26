// Server start hone se pehle check karta hai ke zaroori .env variables set hain
const validateEnv = () => {
  const required = ["MONGO_URI", "JWT_SECRET"];

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required .env variable: ${key}`);
    }
  }
};

module.exports = { validateEnv };
