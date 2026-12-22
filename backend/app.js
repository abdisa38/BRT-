import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import argon2 from "argon2";
import { createHash, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { registration } from "./db.js";
import { installOperations, problem } from "./operations.js";
const digest = (value) => createHash("sha256").update(value).digest("hex");
export function createApp(db, origin) {
  const app = express(),
    api = express.Router(),
    users = db.collection("users"),
    sessions = db.collection("sessions");
  const secure = origin.startsWith("https:"),
    cookie = secure ? "__Host-mwu" : "mwu";
  const options = { httpOnly: true, secure, sameSite: "lax", path: "/" };
  app.disable("x-powered-by");
  if (process.env.TRUST_LOCAL_PROXY === "yes") app.set("trust proxy", "loopback");
  app.use(
    helmet({
      strictTransportSecurity: secure ? undefined : false,
      contentSecurityPolicy: { directives: { "upgrade-insecure-requests": secure ? [] : null } },
    }),
  );
  app.use("/api", api);
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET" && (req.get("origin") !== origin || !req.is("application/json")))
      return res.sendStatus(403);
    next();
  });
  api.use("/auth", rateLimit({ limit: 30, windowMs: 600000 }));
  api.use(rateLimit({ limit: 300, windowMs: 60000, skip: (req) => req.method === "GET" }));
  api.use(async (req, res, next) => {
    const token = req.headers.cookie
      ?.split(/; */)
      .find((c) => c.startsWith(cookie + "="))
      ?.slice(cookie.length + 1);
    if (token) {
      req.sid = digest(token);
      const s = await sessions.findOne({ _id: req.sid, expires: { $gt: new Date() } });
      if (s) req.user = await users.findOne({ _id: s.userId }, { projection: { hash: 0 } });
    }
    next();
  });
  api.use((req, res, next) =>
    express.json({ limit: req.user?.role === "owner" ? "3mb" : "16kb" })(req, res, next),
  );
  api.post("/auth/logout", async (req, res) => {
    if (req.sid) await sessions.deleteOne({ _id: req.sid });
    res.clearCookie(cookie, options).json({});
  });
  const dummyHash = argon2.hash(randomBytes(32));
  for (const register of [false, true])
    api.post(register ? "/auth/register" : "/auth/login", async (req, res) => {
      const { phone, password, name } = (
        register ? registration : registration.omit({ name: true })
      ).parse(req.body);
      let userId;
      if (register) {
        const hash = await argon2.hash(password);
        userId = (await users.insertOne({ name, phone, role: "customer", hash, favorites: [] }))
          .insertedId;
      } else {
        const user = await users.findOne({ phone });
        if (!(await argon2.verify(user?.hash ?? (await dummyHash), password)) || !user)
          throw problem("Invalid phone number or password.", 401);
        userId = user._id;
      }
      const token = randomBytes(32).toString("hex"),
        maxAge = 8 * 3600000;
      if (req.sid) await sessions.deleteOne({ _id: req.sid });
      await sessions.insertOne({
        _id: digest(token),
        userId,
        expires: new Date(Date.now() + maxAge),
      });
      res.cookie(cookie, token, { ...options, maxAge }).json({});
    });
  api.get("/session", async (req, res) => {
    const { items, categories, tables } = await db
      .collection("venue")
      .findOne({ _id: "restaurant" });
    const u = req.user,
      role = u?.role;
    const filter =
      role === "customer"
        ? { actor: u._id }
        : role === "waiter"
          ? { status: { $in: ["Ready", "Served"] } }
          : {};
    const projection = {
      _id: 0,
      id: 1,
      time: 1,
      table: 1,
      status: 1,
      note: 1,
      method: 1,
      lines: 1,
      tier: 1,
    };
    if (role !== "waiter") projection.bono = 1;
    const orders = u
      ? await db
          .collection("orders")
          .find(
            {
              $and: [
                filter,
                { $or: [{ expires: { $exists: false } }, { expires: { $gt: new Date() } }] },
              ],
            },
            { projection },
          )
          .sort({ time: -1 })
          .toArray()
      : [];
    res.json({
      items,
      categories,
      tables,
      orders,
      user: u ? { name: u.name, role } : null,
      favorites: u?.favorites ?? [],
    });
  });
  api.use((req, res, next) =>
    req.user ? next() : res.status(401).json({ error: "Sign in to continue." }),
  );
  api.post("/favorites", async (req, res) => {
    const id = z
      .string()
      .regex(/^[a-zA-Z0-9-]{1,64}$/)
      .parse(req.body.id);
    if (!(await db.collection("venue").findOne({ "items.id": id })))
      throw problem("Dish not found.");
    await users.updateOne({ _id: req.user._id }, [
      {
        $set: {
          favorites: {
            $cond: [
              { $in: [id, "$favorites"] },
              { $setDifference: ["$favorites", [id]] },
              { $concatArrays: ["$favorites", [id]] },
            ],
          },
        },
      },
    ]);
    res.json({});
  });
  installOperations(api, db);
  api.use((req, res) => res.sendStatus(404));
  app.get("/media/:id", async (req, res) => {
    const file = await db.collection("photos").findOne({ _id: req.params.id });
    if (!file) return res.sendStatus(404);
    res.type("image/webp").send(file.bytes.buffer);
  });
  const dist = fileURLToPath(new URL("../dist/", import.meta.url));
  app.use(express.static(dist));
  app.get("/{*path}", (req, res) => res.sendFile("index.html", { root: dist }));
  app.use((error, req, res, next) => {
    if (error instanceof z.ZodError || error.type === "entity.parse.failed")
      return res.status(400).json({ error: "Check the submitted values." });
    if (error.code === 11000)
      return res.status(409).json({ error: "Already exists. Check your details." });
    if (error.publicCode) return res.status(error.publicCode).json({ error: error.message });
    res.status(error.status === 413 ? 413 : 500).json({ error: "Unable to complete request." });
  });
  return app;
}
