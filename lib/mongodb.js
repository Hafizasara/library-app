import { MongoClient } from "mongodb";

// Serverless functions can be invoked many times, so we cache the
// client/connection between invocations instead of reconnecting every
// single request (which would exhaust MongoDB's connection limit fast).

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "library";

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable");
}

let cachedClient = global._mongoClient;
let cachedClientPromise = global._mongoClientPromise;

if (!cachedClientPromise) {
  cachedClient = new MongoClient(uri);
  cachedClientPromise = cachedClient.connect();
  global._mongoClient = cachedClient;
  global._mongoClientPromise = cachedClientPromise;
}

export async function getDb() {
  const client = await cachedClientPromise;
  return client.db(dbName);
}
