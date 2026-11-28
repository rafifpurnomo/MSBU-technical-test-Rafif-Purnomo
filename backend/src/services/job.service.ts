import { eq, sql } from "drizzle-orm";

import { db } from "../db/index.js";
import { jobs } from "../db/schemas/jobs.js";
import { requirements } from "../db/schemas/requirements.js";

export const jobService = {
  getAllJobs: async () => {
    const allJobs = await db.select().from(jobs);

    const result = await Promise.all(
      allJobs.map(async (job) => {
        const jobRequirements = await db
          .select()
          .from(requirements)
          .where(eq(requirements.jobsId, job.jobsId));

        return {
          ...job,
          requirements: jobRequirements,
        };
      }),
    );

    return result;
  },

  getJobById: async (id: number) => {
    const found = await db.select().from(jobs).where(eq(jobs.jobsId, id));

    const result = await Promise.all(
      found.map(async (job) => {
        const jobRequirements = await db
          .select()
          .from(requirements)
          .where(eq(requirements.jobsId, job.jobsId));

        return {
          ...job,
          requirements: jobRequirements,
        };
      }),
    );
    return result[0] ?? null;
  },

  createJob: async (data: {
    id: string;
    title: string;
    description: string;
    requirements: {
      description: string;
      type: "must" | "nice";
    }[];
  }) => {
    return await db.transaction(async (tx) => {
      // Seeded/imported jobs may have explicit jobs_id values while the
      // PostgreSQL serial sequence remains at its initial value. Serialize job
      // creation while advancing that sequence to at least the current max.
      await tx.execute(sql`LOCK TABLE ${jobs} IN SHARE ROW EXCLUSIVE MODE`);
      await tx.execute(sql`
        WITH sequence_state AS (
          SELECT
            COALESCE(MAX(jobs_id), 0) AS max_id,
            (SELECT last_value FROM jobs_jobs_id_seq) AS sequence_value
          FROM ${jobs}
        )
        SELECT setval(
          pg_get_serial_sequence('jobs', 'jobs_id'),
          GREATEST(COALESCE(sequence_value, 0), max_id, 1),
          GREATEST(COALESCE(sequence_value, 0), max_id) > 0
        )
        FROM sequence_state
      `);

      const [newJob] = await tx
        .insert(jobs)
        .values({
          id: data.id,
          title: data.title,
          description: data.description,
        })
        .returning();

      const newRequirements =
        data.requirements.length > 0
          ? await tx
              .insert(requirements)
              .values(
                data.requirements.map((item) => ({
                  jobsId: newJob.jobsId,
                  description: item.description,
                  type: item.type,
                })),
              )
              .returning()
          : [];

      return {
        ...newJob,
        requirements: newRequirements,
      };
    });
  },
};
