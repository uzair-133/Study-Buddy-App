const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

// Allowed frontend URLs ki list
const allowedOrigins = [];

if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL.replace(/\/+$/, ""));
}

if (process.env.CORS_ORIGINS) {
  const extraUrls = process.env.CORS_ORIGINS.split(",");
  for (const url of extraUrls) {
    const clean = url.trim().replace(/\/+$/, "");
    if (clean) allowedOrigins.push(clean);
  }
}

const corsOptions = {
  origin: (origin, callback) => {
    // Postman / mobile apps / same-origin requests mein origin nahi hota
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/+$/, "");

    // Local development mein localhost allow karo
    if (!isProduction && (cleanOrigin.startsWith("http://localhost:") || cleanOrigin.startsWith("http://127.0.0.1:"))) {
      return callback(null, true);
    }

    // Production mein sirf allowed frontend URLs allow karo
    if (allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = { corsOptions, isProduction };
