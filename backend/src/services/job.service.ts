import { eq } from "drizzle-orm";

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
          .where(eq(requirements.jobId, job.id));

        return {
          ...job,
          requirements: jobRequirements,
        };
      }),
    );

    return result;
  },

  getJobById: async (id: string) => {
    const result = await db.select().from(jobs).where(eq(jobs.id, id));

    return result[0] ?? null;
  },
};
