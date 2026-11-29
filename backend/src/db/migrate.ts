import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

try {
  await migrate(drizzle({ client: pool }), {
    migrationsFolder: "./drizzle",
  });
  console.log("Database migrations completed.");
} finally {
  await pool.end();
}
