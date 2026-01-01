import "dotenv/config";
import { MongoClient, Db, Collection } from "mongodb";
import * as schema from "@shared/schema";

if (!process.env.MONGODB_URI) {
  throw new Error(
    "MONGODB_URI must be set. Did you forget to provision a database?",
  );
}

let dbInstance: Db | null = null;
let client: MongoClient | null = null;

async function getDb(): Promise<Db> {
  if (dbInstance) {
    return dbInstance;
  }

  client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();
  dbInstance = client.db("voice_translate");
  return dbInstance;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
  }
}

export async function getTranslationsCollection(): Promise<Collection<schema.Translation>> {
  const db = await getDb();
  return db.collection<schema.Translation>("translations");
}
