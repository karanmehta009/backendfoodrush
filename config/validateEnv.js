// ─────────────────────────────────────────────
// config/validateEnv.js — Fail-fast env validation
// ─────────────────────────────────────────────

const REQUIRED_VARS = [
  "MONGO_URI",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
  "CLIENT_URL",
];

export default function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("\n❌ FATAL: Missing required environment variables:");
    missing.forEach((key) => console.error(`   → ${key}`));
    console.error("\n   Copy .env.example to .env and fill in the values.\n");
    process.exit(1);
  }

  // Set defaults for optional vars
  process.env.PORT = process.env.PORT || "5000";
  process.env.NODE_ENV = process.env.NODE_ENV || "development";
  process.env.JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || "15m";
  process.env.JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || "7d";
  process.env.COOKIE_SECURE = process.env.COOKIE_SECURE || "false";

  console.log(`✅ Env validated (${process.env.NODE_ENV} mode)`);
}
