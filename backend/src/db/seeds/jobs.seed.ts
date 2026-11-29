import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { eq, sql } from "drizzle-orm";

import { db } from "../index.js";
import { jobs } from "../schemas/jobs.js";
import { requirements } from "../schemas/requirements.js";

interface JobDataset {
  jobsId?: number;
  id: string;
  title: string;
  description: string;
  requirements: {
    text: string;
    type: "must" | "nice";
  }[];
}

async function seedJobs() {
  try {
    const filePath = resolve(process.cwd(), "src/db/data/jobs.json");

    const fileContent = await readFile(filePath, "utf-8");
    const jobData: JobDataset[] = JSON.parse(fileContent);

    await db.transaction(async (tx) => {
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

      for (const job of jobData) {
        const { id, title, description, requirements: jobRequirements } = job;

        const [existingJob] = await tx
          .select()
          .from(jobs)
          .where(sql`${jobs.id} = ${id} AND ${jobs.title} = ${title}`)
          .limit(1);

        let savedJob;

        if (existingJob) {
          [savedJob] = await tx
            .update(jobs)
            .set({
              description,
              updatedAt: new Date(),
            })
            .where(eq(jobs.jobsId, existingJob.jobsId))
            .returning();
        } else {
          [savedJob] = await tx
            .insert(jobs)
            .values({ id, title, description })
            .returning();
        }

        await tx
          .delete(requirements)
          .where(eq(requirements.jobsId, savedJob.jobsId));

        if (jobRequirements.length > 0) {
          await tx.insert(requirements).values(
            jobRequirements.map((req) => ({
              jobsId: savedJob.jobsId,
              description: req.text,
              type: req.type,
            })),
          );
        }
      }
    });

    console.log("Jobs seeded successfully!");
  } catch (error) {
    console.error("Failed to seed jobs:", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

seedJobs();
