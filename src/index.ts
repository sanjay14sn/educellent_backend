import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectMongo } from "./db.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { publicRouter } from "./routes/public.js";
import { seedDatabaseIfEmpty } from "./store.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? corsOrigins
        : (origin, callback) => {
            if (!origin || corsOrigins.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin)) {
              callback(null, true);
            } else {
              callback(null, corsOrigins.includes(origin));
            }
          },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", async (_req, res) => {
  try {
    await connectMongo();
    res.json({ ok: true, service: "educellentbackend", database: process.env.MONGODB_DB_NAME ?? "db" });
  } catch (error) {
    res.status(503).json({
      ok: false,
      service: "educellentbackend",
      error: error instanceof Error ? error.message : "Database unavailable",
    });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/public", publicRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

async function start() {
  await connectMongo();
  await seedDatabaseIfEmpty();

  app.listen(port, () => {
    console.log(`Educellent backend listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
