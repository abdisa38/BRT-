import { connect, setup } from "./db.js";
import { createApp } from "./app.js";
let client;
try {
  const origin = new URL(process.env.APP_ORIGIN);
  if (origin.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(origin.hostname))
    throw Error();
  client = await connect();
  const db = client.db("mwu_bce");
  await setup(db);
  const app = createApp(db, origin.origin);
  const server = app.listen(Number(process.env.PORT || 3000), "127.0.0.1", () =>
    console.log("MWU BCE server ready"),
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, () => server.close(() => client.close()));
} catch {
  console.error("Startup failed. Check APP_ORIGIN, MONGODB_URI and database permissions.");
  await client?.close();
  process.exitCode = 1;
}
