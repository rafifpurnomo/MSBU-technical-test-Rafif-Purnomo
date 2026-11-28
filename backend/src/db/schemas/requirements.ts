import { pgTable, serial, integer, text, pgEnum } from "drizzle-orm/pg-core";

import { jobs } from "./jobs.js";

export const requirementTypeEnum = pgEnum("requirement_type", ["must", "nice"]);

export const requirements = pgTable("requirements", {
  id: serial("id").primaryKey(),

  jobsId: integer("jobs_id")
    .notNull()
    .references(() => jobs.jobsId, { onDelete: "cascade" }),

  description: text("description").notNull(),

  type: requirementTypeEnum("type").notNull(),
});
