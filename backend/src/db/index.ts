import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, types } from "pg";

// PostgreSQL `timestamp` values have no zone information. The project stores
// these wall-clock values in WIB (UTC+7), so parse them explicitly instead of
// relying on the timezone configured on the Node.js host.
types.setTypeParser(
  1114,
  (value) =>
    new Date(
      `${value.replace(" ", "T").replace(/(\.\d{3})\d+/, "$1")}+07:00`,
    ),
);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});
export const db = drizzle({ client: pool });
