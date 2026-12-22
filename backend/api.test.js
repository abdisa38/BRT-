import sharp from "sharp";
import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import { createApp } from "./app.js";
import { initialVenue, setup } from "./db.js";
import { readFile } from "node:fs/promises";
test("MongoDB order lifecycle, role boundaries, CRUD and payment gating", async (t) => {
  const rs = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const client = new MongoClient(rs.getUri());
  t.after(async () => {
    await client.close();
    await rs.stop();
  });
  const db = client.db("test");
  assert.equal((await setup(db)).upsertedCount, 1);
  const seeded = await db.collection("venue").findOne({ _id: "restaurant" });
  assert.deepEqual(seeded, initialVenue);
  assert.deepEqual(
    seeded,
    JSON.parse(await readFile(new URL("./venue.json", import.meta.url), "utf8")),
  );
  assert.equal((await setup(db)).upsertedCount, 0);
  const origin = "http://localhost:3000";
  const app = createApp(db, origin);
  const post = (agent, path, data) =>
    agent
      .post("/api/" + path)
      .set("Origin", origin)
      .send(data);
  const snapshot = async (agent) => (await agent.get("/api/session").expect(200)).body;
  const guest = request.agent(app),
    password = randomUUID(),
    phone = "0912345678";
  await post(guest, "auth/register", { phone, name: "Example", password }).expect(200);
  await post(guest, "auth/logout", {}).expect(200);
  await post(guest, "auth/login", { phone, password }).expect(200);
  assert.equal((await snapshot(guest)).user.role, "customer");
  await guest.post("/api/auth/logout").send({}).expect(403);
  const [a, b, c, w] = await Promise.all(
    ["customer", "owner", "cashier", "waiter"].map(async (role, i) => {
      const agent = request.agent(app);
      await post(agent, "auth/register", {
        phone: `090000000${i}`,
        password: randomUUID(),
        name: role,
      }).expect(200);
      await db.collection("users").updateOne({ name: role }, { $set: { role } });
      return agent;
    }),
  );
  const table = { previous: null, number: "01" };
  await post(a, "tables", table).expect(403);
  await post(b, "tables", table).expect(200);
  const data = await snapshot(a);
  assert.equal(data.orders.length, 0);
  const dish = data.items[0];
  await post(b, "menu", { ...dish, available: false }).expect(200);
  await post(b, "menu", dish).expect(200);
  const photo =
    "data:image/jpeg;base64," +
    (
      await sharp({ create: { width: 16, height: 16, channels: 3, background: "white" } })
        .jpeg()
        .toBuffer()
    ).toString("base64");
  await post(b, "menu", { ...dish, photo }).expect(200);
  const saved = (await snapshot(a)).items[0];
  await a.get(saved.photo).expect("Content-Type", /webp/).expect(200);
  const cart = {
    table: "01",
    lines: [{ id: dish.id, price: dish.staff, qty: 1 }],
    note: "",
    tier: "staff",
    key: randomUUID(),
  };
  await post(a, "checkout", { ...cart, lines: [{ ...cart.lines[0], price: 1 }] }).expect(409);
  const { id } = (await post(a, "checkout", cart).expect(200)).body;
  await post(a, "checkout", cart).expect(200);
  assert.equal((await snapshot(c)).orders.length, 1);
  const status = (agent, status, bono) => post(agent, `orders/${id}/status`, { status, bono });
  await status(a, "Paid").expect(403);
  await status(c, "Preparing").expect(409);
  await status(c, "Paid").expect(200);
  await status(c, "Preparing").expect(200);
  await status(c, "Ready").expect(200);
  assert.equal((await snapshot(w)).orders[0].bono, undefined);
  const { bono } = (await snapshot(a)).orders[0];
  await status(w, "Served", "0000").expect(409);
  await status(w, "Served", bono).expect(200);
  await status(w, "Served", bono).expect(409);
  assert.equal((await snapshot(guest)).orders.length, 0);
  await post(c, "auth/logout", {}).expect(200);
  assert.equal((await snapshot(c)).user, null);
});
