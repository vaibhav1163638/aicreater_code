import { Redis, type RedisOptions } from "ioredis";
import { env } from "./env.js";

type RedisClientName =
  | "bullmq:queue"
  | "bullmq:worker"
  | "socket:publisher"
  | "socket:subscriber"
  | "app:health";

const redisClients = new Map<RedisClientName, Redis>();
const loggedClients = new Set<RedisClientName>();
let cachedRedisVersion: string | null = null;

function shouldUseTls(host: string) {
  return !["127.0.0.1", "localhost"].includes(host.toLowerCase());
}

function buildRedisOptions(connectionName: RedisClientName): RedisOptions {
  const options: RedisOptions = {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    connectionName,
    maxRetriesPerRequest: null,
    lazyConnect: true,
    enableReadyCheck: false,
  };

  if (env.REDIS_PASSWORD) {
    options.password = env.REDIS_PASSWORD;
    options.username = "default";
  }

  // if (shouldUseTls(env.REDIS_HOST)) {
  //   options.tls = {};
  // }

  return options;
}

function attachLogging(client: Redis, connectionName: RedisClientName) {
  if (loggedClients.has(connectionName)) {
    return;
  }

  loggedClients.add(connectionName);

  client.on("connect", () => {
    console.info(`[redis] ${connectionName} connected`);
  });

  client.on("ready", () => {
    console.info(`[redis] ${connectionName} ready`);
  });

  client.on("reconnecting", () => {
    console.warn(`[redis] ${connectionName} reconnecting`);
  });

  client.on("error", (error) => {
    console.error(`[redis] ${connectionName} error`, error);
  });

  client.on("close", () => {
    console.warn(`[redis] ${connectionName} closed`);
  });

  client.on("end", () => {
    console.warn(`[redis] ${connectionName} ended`);
  });
}

export function getRedisConnection(connectionName: RedisClientName) {
  const existing = redisClients.get(connectionName);
  if (existing) {
    return existing;
  }

  const client = new Redis(buildRedisOptions(connectionName));
  attachLogging(client, connectionName);
  redisClients.set(connectionName, client);
  return client;
}

export const queueRedisConnection = getRedisConnection("bullmq:queue");
export const workerRedisConnection = getRedisConnection("bullmq:worker");
export const redisPublisher = getRedisConnection("socket:publisher");
export const redisSubscriber = getRedisConnection("socket:subscriber");
const healthRedisConnection = getRedisConnection("app:health");

async function connectRedisClient(client: Redis) {
  if (client.status === "ready" || client.status === "connect" || client.status === "connecting") {
    return;
  }

  await client.connect();
}

function parseRedisVersion(info: string) {
  const match = info.match(/redis_version:([0-9.]+)/);
  return match?.[1] ?? null;
}

function isRedisVersionSupported(version: string) {
  const [major = 0] = version.split(".").map((value) => Number.parseInt(value, 10));
  return major >= 5;
}

export async function getRedisServerVersion() {
  if (cachedRedisVersion) {
    return cachedRedisVersion;
  }

  await connectRedisClient(healthRedisConnection);
  const info = await healthRedisConnection.info("server");
  const version = parseRedisVersion(info);

  if (!version) {
    throw new Error("Unable to determine Redis server version.");
  }

  cachedRedisVersion = version;
  return version;
}

export async function ensureRedisCompatibility() {
  const version = await getRedisServerVersion();

  if (!isRedisVersionSupported(version)) {
    throw new Error(
      `Redis ${version} is installed, but BullMQ requires Redis 5.0.0 or newer. Please upgrade Redis or point the Redis Cloud env vars to a compatible server.`,
    );
  }

  return version;
}

export async function initializeApiRedis() {
  await Promise.all([
    connectRedisClient(queueRedisConnection),
    connectRedisClient(redisPublisher),
    connectRedisClient(redisSubscriber),
    connectRedisClient(healthRedisConnection),
  ]);

  const version = await ensureRedisCompatibility();
  console.info(`[redis] using Redis ${version} on ${env.REDIS_HOST}:${env.REDIS_PORT}`);
}

export async function initializeWorkerRedis() {
  await Promise.all([
    connectRedisClient(workerRedisConnection),
    connectRedisClient(healthRedisConnection),
  ]);

  const version = await ensureRedisCompatibility();
  console.info(
    `[redis] worker using Redis ${version} on ${env.REDIS_HOST}:${env.REDIS_PORT}`,
  );
}
