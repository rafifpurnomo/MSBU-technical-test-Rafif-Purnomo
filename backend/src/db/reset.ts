import { db } from "./index.js";
import { sql } from "drizzle-orm";

async function resetDatabase() {
  await db.execute(sql`
    DROP TABLE IF EXISTS analyses, applications, requirements, jobs CASCADE;
  `);

  console.log("Database tables dropped.");
  process.exit(0);
}

resetDatabase().catch(console.error);
