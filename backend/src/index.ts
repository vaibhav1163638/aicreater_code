import http from "node:http";
import mongoose from "mongoose";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import {
  ensureRedisCompatibility,
  getRedisServerVersion,
  initializeApiRedis,
} from "./config/redis.js";
import { assignmentRouter } from "./routes/assignment.routes.js";
import { createSocketServer } from "./lib/socket-state.js";
import { registerSocketBridges } from "./socket/index.js";

const app = express();
const server = http.createServer(app);

app.use(
  cors({
    origin: [
    "http://localhost:3000",
  env.CLIENT_URL,
   ],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", async (_req, res) => {
  try {
    const redisVersion = await getRedisServerVersion();
    const redisCompatible = Number.parseInt(redisVersion.split(".")[0] || "0", 10) >= 5;

    res.json({
      ok: true,
      redisVersion,
      redisCompatible,
    });
  } catch (error) {
    res.status(503).json({
      ok: false,
      message: error instanceof Error ? error.message : "Redis health check failed.",
    });
  }
});

app.use("/assignments", assignmentRouter);

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({
    message: error.message || "Internal server error.",
  });
});

async function bootstrap() {
  await mongoose.connect(env.MONGO_URI);
  await initializeApiRedis();
  await ensureRedisCompatibility();
  createSocketServer(server);
  await registerSocketBridges();
  const redisVersion = await getRedisServerVersion();
  console.log(`Connected to Redis ${redisVersion}`);

  server.listen(env.PORT, () => {
    console.log(`Backend server listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to bootstrap backend", error);
  process.exit(1);
});
