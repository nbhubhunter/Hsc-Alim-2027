import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";

const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!TURSO_DATABASE_URL || !TURSO_AUTH_TOKEN) {
  throw new Error("Set Turso environment variables first.");
}
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error("Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (at least 12 characters).");
}

const email = ADMIN_EMAIL.trim().toLowerCase();
const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
const client = createClient({ url: TURSO_DATABASE_URL, authToken: TURSO_AUTH_TOKEN });
const now = Date.now();
await client.execute({
  sql: `INSERT INTO admin_users (email, name, password_hash, created_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, name = excluded.name`,
  args: [email, email.split("@")[0], passwordHash, now]
});
console.log(`Admin account ready for ${email}. Password was not printed or stored in source control.`);
client.close();
