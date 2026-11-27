import {
  pgTable,
  serial,
  integer,
  text,
  jsonb,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { applications } from "./applications.js";

export const analyses = pgTable(
  "analyses",
  {
    id: serial("id").primaryKey(),

    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),

    profile: jsonb("profile").$type<Record<string, unknown>>(),

    requirements: jsonb("requirements").$type<Record<string, unknown>[]>(),

    summary: text("summary"),

    score: integer("score"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("analyses_application_id_unique").on(table.applicationId),
  ],
);
