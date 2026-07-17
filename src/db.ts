import { MongoClient, type Db } from "mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in environment variables.");
  }
  return uri;
}

function getDbName() {
  return process.env.MONGODB_DB_NAME ?? "db";
}

export async function connectMongo() {
  if (db) return db;

  client = new MongoClient(getMongoUri());
  await client.connect();
  db = client.db(getDbName());
  console.log(`MongoDB connected → database "${getDbName()}"`);
  return db;
}

export function getDatabase() {
  if (!db) {
    throw new Error("MongoDB is not connected. Call connectMongo() first.");
  }
  return db;
}

export async function closeMongo() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
