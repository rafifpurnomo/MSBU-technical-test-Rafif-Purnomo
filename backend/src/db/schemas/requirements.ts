import { pgTable, serial, varchar, text, pgEnum } from "drizzle-orm/pg-core";

import { jobs } from "./jobs.js";

export const requirementTypeEnum = pgEnum("requirement_type", ["must", "nice"]);

export const requirements = pgTable("requirements", {
  id: serial("id").primaryKey(),

  jobId: varchar("job_id", { length: 100 })
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),

  description: text("description").notNull(),

  type: requirementTypeEnum("type").notNull(),
});
