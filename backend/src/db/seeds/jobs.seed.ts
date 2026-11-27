import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { eq } from "drizzle-orm";

import { db } from "../index.js";
import { jobs } from "../schemas/jobs.js";
import { requirements } from "../schemas/requirements.js";

interface JobDataset {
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
    const filePath = resolve(process.cwd(), "../dataset/jobs.json");

    const fileContent = await readFile(filePath, "utf-8");
    const jobData: JobDataset[] = JSON.parse(fileContent);

    await db.transaction(async (tx) => {
      for (const job of jobData) {
        const { requirements: jobRequirements, ...jobInfo } = job;

        await tx
          .insert(jobs)
          .values(jobInfo)
          .onConflictDoUpdate({
            target: jobs.id,
            set: {
              title: jobInfo.title,
              description: jobInfo.description,
              updatedAt: new Date(),
            },
          });

        await tx.delete(requirements).where(eq(requirements.jobId, job.id));

        if (jobRequirements.length > 0) {
          await tx.insert(requirements).values(
            jobRequirements.map((req) => ({
              jobId: job.id,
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
