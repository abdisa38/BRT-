import { connect, initialVenue, setup } from "./db.js";
import { writeFile } from "node:fs/promises";
import { deepStrictEqual } from "node:assert";

if (process.argv.includes("--export")) {
  await writeFile(
    new URL("./venue.json", import.meta.url),
    JSON.stringify(initialVenue, null, 2) + "\n",
  );
} else {
  let client;
  try {
    client = await connect();
    const db = client.db("mwu_bce");
    const result = await setup(db);
    const venue = await db.collection("venue").findOne({ _id: initialVenue._id });
    if (result.upsertedCount) deepStrictEqual(venue, initialVenue);
    console.log(result.upsertedCount ? "Inserted and verified." : "Existing menu preserved.");
    console.log(
      `mwu_bce.venue / restaurant: ${venue.items.length} items, ${venue.categories.length} categories`,
    );
  } catch (error) {
    console.error(
      "Seed failed:",
      error.code ?? error.name,
      "Check Atlas DNS, access and backend/.env.",
    );
    process.exitCode = 1;
  } finally {
    await client?.close();
  }
}
