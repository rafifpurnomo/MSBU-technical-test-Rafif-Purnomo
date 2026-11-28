import {
  pgTable,
  serial,
  varchar,
  timestamp,
  pgEnum,
  integer,
} from "drizzle-orm/pg-core";

import { jobs } from "./jobs.js";

export const applicationStatusEnum = pgEnum("application_status", [
  "new",
  "shortlisted",
  "rejected",
]);

export const analysisStatusEnum = pgEnum("analysis_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);

export const applications = pgTable("applications", {
  id: serial("id").primaryKey(),

  jobsId: integer("jobs_id")
    .notNull()
    .references(() => jobs.jobsId, { onDelete: "cascade" }),

  name: varchar("name", { length: 255 }).notNull(),

  email: varchar("email", { length: 255 }).notNull(),

  cvPath: varchar("cv_path", { length: 500 }).notNull(),

  status: applicationStatusEnum("status").default("new").notNull(),

  analysisStatus: analysisStatusEnum("analysis_status")
    .default("pending")
    .notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});
