const Redis = require("ioredis");

const rawUrl = process.env.REDIS_URL?.trim().replace(/^["']|["']$/g, "");
const redisUrl = rawUrl?.includes("upstash.io") ? rawUrl.replace(/^redis:\/\//, "rediss://") : rawUrl;
const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL;

const redis =
  redisUrl || !isProd
    ? new Redis(redisUrl || "redis://localhost:6380", {
        maxRetriesPerRequest: 1,
        connectTimeout: 3000,
        retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
      })
    : null;

redis?.on("connect", () => console.log("Redis Connected Successfully"));
redis?.on("error", (err) => console.warn("Redis Error, MongoDB Will Handle Requests:", err.message));

const fallbacks = { get: null, set: null, keys: [], del: 0 };

module.exports = {
  ...Object.fromEntries(
    Object.entries(fallbacks).map(([cmd, fallback]) => [
      cmd,
      async (...args) => {
        if (!redis || redis.status === "end") return fallback;
        try {
          return await redis[cmd](...args);
        } catch (err) {
          console.warn(`Redis ${cmd} failed:`, err.message);
          return fallback;
        }
      },
    ])
  ),
  getStatus: async () => {
    if (!redis) return "Disabled (REDIS_URL missing)";
    try {
      await redis.ping();
      return "Connected";
    } catch (err) {
      return `Error: ${err.message}`;
    }
  },
};
