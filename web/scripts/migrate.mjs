import { readFile } from "node:fs/promises";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url || !authToken) {
  throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN before migrating.");
}

const client = createClient({ url, authToken });
const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
await client.executeMultiple(schema);
console.log("Turso schema is ready. No demo or student records were inserted.");
client.close();
