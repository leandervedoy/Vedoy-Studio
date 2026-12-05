import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Set DATABASE_URL to the PostgreSQL database used by Growth.");
  process.exit(1);
}

const root = path.dirname(fileURLToPath(import.meta.url));
const migration = await readFile(path.join(root, "../data/migrations/20261205_growth_work_management.sql"), "utf8");
const sql = postgres(databaseUrl, { max: 1, prepare: false, ssl: databaseUrl.includes("localhost") || databaseUrl.includes("@db:") ? false : "require" });
try {
  await sql.unsafe(migration);
  console.log("Growth work management migration applied.");
} finally {
  await sql.end();
}
