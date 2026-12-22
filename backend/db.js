import { MongoClient } from "mongodb";
import { catalog, categories } from "../frontend/catalog.ts";
import { z } from "zod";
export const registration = z.strictObject({
  name: z.string().trim().min(1).max(60),
  phone: z
    .string()
    .regex(/^(0|\+251)[79]\d{8}$/)
    .transform((s) => "+251" + s.slice(-9)),
  password: z.string().min(12).max(128),
});
export async function connect() {
  if (!process.env.MONGODB_URI) throw Error("MONGODB_URI missing");
  const client = new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 20,
  });
  await client.connect();
  return client;
}
export const initialVenue = {
  _id: "restaurant",
  items: catalog,
  categories,
  tables: [],
  nextCategory: categories.length + 1,
  serial: 0,
};

export async function setup(db) {
  await db.collection("users").createIndex({ phone: 1 }, { unique: true });
  await db.collection("sessions").createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await db.collection("orders").createIndex({ actor: 1, key: 1 }, { unique: true });
  await db.collection("orders").createIndex({ id: 1 }, { unique: true });
  await db.collection("orders").createIndex({ time: -1 });
  await db.collection("orders").createIndex({ actor: 1, time: -1 });
  await db.collection("orders").createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  return db
    .collection("venue")
    .updateOne({ _id: initialVenue._id }, { $setOnInsert: initialVenue }, { upsert: true });
}
