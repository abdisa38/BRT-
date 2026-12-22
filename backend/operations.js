import { z } from "zod";
import { randomInt, randomUUID } from "node:crypto";
import sharp from "sharp";
import { rateLimit } from "express-rate-limit";
import { catalog } from "../frontend/catalog.ts";
export const problem = (message, publicCode = 409) =>
  Object.assign(new Error(message), { publicCode });
const text = (n) => z.string().trim().min(1).max(n),
  id = z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),
  price = z.int().min(1).max(99999),
  table = z.string().regex(/^(0[1-9]|[1-9][0-9]{1,2})$/),
  note = z.string().trim().max(180);
const item = z
  .strictObject({
    id,
    en: text(70),
    am: text(70),
    category: z.int().positive(),
    staff: price.nullable(),
    student: price.nullable(),
    available: z.boolean(),
    popular: z.boolean(),
    photo: text(2800000),
    description: z.string().max(300),
  })
  .refine((i) => i.staff || i.student);
const checkout = z.strictObject({
  key: z.uuid(),
  tier: z.enum(["staff", "student"]),
  table,
  note,
  lines: z
    .array(z.strictObject({ id, qty: z.int().min(1).max(99), price }))
    .min(1)
    .max(100),
});
export function installOperations(api, db) {
  const venue = db.collection("venue"),
    orders = db.collection("orders");
  const throttle = rateLimit({
    limit: 10,
    windowMs: 60000,
    keyGenerator: (req) => req.user._id.toString(),
  });
  api.use("/checkout", throttle);
  api.use(
    "/orders/:id/status",
    rateLimit({
      limit: 5,
      windowMs: 900000,
      keyGenerator: (req) => req.user._id + ":" + req.params.id,
      skipSuccessfulRequests: true,
    }),
  );
  // Serialize related venue changes and record each mutation in the same transaction.
  function post(path, roles, schema, apply) {
    api.post(path, async (req, res) => {
      const { role, _id: actor } = req.user;
      if (!roles.includes(role)) throw problem("Access denied.", 403);
      const data = schema.parse(req.body);
      const result = await db.client.withSession((session) =>
        session.withTransaction(async () => {
          const v = await venue.findOne({ _id: "restaurant" }, { session });
          const response = await apply(v, data, { session, actor, role, orderId: req.params.id });
          v.revision = (v.revision ?? 0) + 1;
          await venue.replaceOne({ _id: v._id }, v, { session });
          await db
            .collection("audit")
            .insertOne(
              {
                actor,
                role,
                path,
                target: req.params.id ?? response?.id ?? data.id ?? data.previous ?? data.number,
                time: new Date(),
              },
              { session },
            );
          return response ?? {};
        }),
      );
      res.json(result);
    });
  }
  post("/menu", ["owner"], item, async (v, d, { session }) => {
    if (!v.categories.some((c) => c.id === d.category))
      throw problem("Select an existing category.");
    const row = { ...d };
    if (row.photo.startsWith("data:image/jpeg;base64,")) {
      const bytes = await sharp(Buffer.from(row.photo.split(",")[1], "base64"), {
        limitInputPixels: 2000000,
      })
        .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
        .webp()
        .toBuffer()
        .catch(() => {
          throw problem("Invalid photo.");
        });
      const key = randomUUID();
      await db.collection("photos").insertOne({ _id: key, bytes }, { session });
      row.photo = "/media/" + key;
    } else if (
      !catalog.some((i) => i.photo === row.photo) &&
      !v.items.some((i) => i.id === row.id && i.photo === row.photo)
    )
      throw problem("Unknown photo.");
    const index = v.items.findIndex((i) => i.id === row.id);
    if (index < 0) v.items.unshift(row);
    else v.items[index] = row;
  });
  post("/menu/delete", ["owner"], z.strictObject({ id }), async (v, d, { session }) => {
    v.items = v.items.filter((i) => i.id !== d.id);
    await db
      .collection("users")
      .updateMany({ favorites: d.id }, { $pull: { favorites: d.id } }, { session });
  });
  post(
    "/categories",
    ["owner"],
    z.strictObject({ id: z.int().nonnegative(), en: text(32), am: text(32), drink: z.boolean() }),
    (v, c) => {
      if (
        v.categories.some(
          (i) => i.id !== c.id && (i.en.toLowerCase() === c.en.toLowerCase() || i.am === c.am),
        )
      )
        throw problem("Duplicate category.");
      if (c.id) v.categories = v.categories.map((i) => (i.id === c.id ? c : i));
      else v.categories.push({ ...c, id: v.nextCategory++ });
    },
  );
  post("/categories/delete", ["owner"], z.strictObject({ id: z.int().positive() }), (v, d) => {
    if (v.items.some((i) => i.category === d.id) || v.categories.length === 1)
      throw problem("Category is required.");
    v.categories = v.categories.filter((c) => c.id !== d.id);
  });
  post(
    "/tables",
    ["owner"],
    z.strictObject({ previous: table.nullable(), number: table.nullable() }),
    async (v, { previous, number }, { session }) => {
      if (
        previous &&
        (!v.tables.includes(previous) ||
          (await orders.findOne(
            {
              table: previous,
              status: { $ne: "Served" },
              $or: [{ expires: { $exists: false } }, { expires: { $gt: new Date() } }],
            },
            { session },
          )))
      )
        throw problem("Check table and finish open tickets first.");
      if (number && v.tables.includes(number)) throw problem("Duplicate table.");
      v.tables = v.tables.filter((n) => n !== previous);
      if (number) v.tables.push(number);
      if (!v.tables.length) throw problem("Keep one table.");
      v.tables.sort((a, b) => a - b);
    },
  );
  post("/checkout", ["cashier", "customer"], checkout, async (v, c, { actor, session, role }) => {
    const prior = await orders.findOne({ actor, key: c.key }, { session });
    if (prior) return { id: prior.id };
    const cash = role === "cashier";
    if (!cash && c.tier !== "staff")
      throw problem("Student prices require cashier verification.", 403);
    if (!v.tables.includes(c.table) || new Set(c.lines.map((i) => i.id)).size !== c.lines.length)
      throw problem("Check table and dishes.");
    const lines = c.lines.map(({ id, qty, price }) => {
      const dish = v.items.find((i) => i.id === id);
      if (!dish?.available || dish[c.tier] !== price)
        throw problem("Menu changed. Review your order.");
      return { id, qty, price: dish[c.tier], en: dish.en, am: dish.am };
    });
    const id = String(++v.serial),
      time = Date.now();
    await orders.insertOne(
      {
        ...c,
        id,
        actor,
        lines,
        time,
        method: "Cash",
        ...(cash
          ? { status: "Paid", bono: String(randomInt(1000, 10000)), paidBy: actor, paidAt: time }
          : { status: "Unpaid", expires: new Date(time + 900000) }),
      },
      { session },
    );
    return { id };
  });
  post(
    "/orders/:id/details",
    ["owner", "cashier"],
    z.strictObject({ table, note }),
    async (v, d, { session, orderId }) => {
      if (!v.tables.includes(d.table)) throw problem("Invalid table.");
      const r = await orders.updateOne(
        { id: orderId, status: { $in: ["Paid", "Preparing", "Ready"] } },
        { $set: d },
        { session },
      );
      if (!r.matchedCount) throw problem("Order cannot be edited.");
    },
  );
  post(
    "/orders/:id/status",
    ["cashier", "waiter"],
    z.strictObject({
      status: z.enum(["Paid", "Preparing", "Ready", "Served"]),
      bono: z
        .string()
        .regex(/^\d{4}$/)
        .optional(),
    }),
    async (v, { status, bono }, { orderId, session, actor, role }) => {
      const from = { Paid: "Unpaid", Preparing: "Paid", Ready: "Preparing", Served: "Ready" };
      if ((status === "Served") !== (role === "waiter")) throw problem("Access denied.", 403);
      const query = { id: orderId, status: from[status] },
        update = { $set: { status } };
      if (status === "Served") {
        if (!bono) throw problem("Bono required.");
        query.bono = bono;
        update.$unset = { bono: "" };
      }
      if (status === "Paid") {
        query.expires = { $gt: new Date() };
        const pending = await orders.findOne(query, { session });
        if (
          !pending ||
          pending.lines.some(
            (l) =>
              !v.items.some((i) => i.id === l.id && i.available && i[pending.tier] === l.price),
          )
        )
          throw problem("Request expired or menu changed. Do not collect payment.");
        update.$unset = { expires: "" };
        Object.assign(update.$set, {
          paidBy: actor,
          paidAt: Date.now(),
          bono: String(randomInt(1000, 10000)),
        });
      }
      const r = await orders.updateOne(query, update, { session });
      if (!r.matchedCount) throw problem("Incorrect bono or order already processed.");
    },
  );
}
