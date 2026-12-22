import { connect, registration } from "./db.js";
import argon2 from "argon2";
import { z } from "zod";
let client;
try {
  const { name, phone, password } = registration.parse({
    name: process.env.STAFF_NAME,
    phone: process.env.STAFF_PHONE,
    password: process.env.STAFF_PASSWORD,
  });
  const role = z.enum(["owner", "waiter", "cashier"]).parse(process.env.STAFF_ROLE);
  client = await connect();
  const users = client.db("mwu_bce").collection("users");
  await users.createIndex({ phone: 1 }, { unique: true });
  await users.insertOne({ name, phone, role, hash: await argon2.hash(password), favorites: [] });
  console.log("Staff account created.");
} catch {
  console.error(
    "Could not create staff account. Check inputs, database access and duplicate numbers.",
  );
  process.exitCode = 1;
} finally {
  await client?.close();
}
