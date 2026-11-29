import { pgTable, varchar, text, timestamp, serial } from "drizzle-orm/pg-core";

export const jobs = pgTable("jobs", {
  jobsId: serial("jobs_id").primaryKey(),
  id: varchar("id", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
