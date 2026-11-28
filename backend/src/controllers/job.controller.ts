import type { Context } from "hono";
import { jobService } from "../services/job.service.js";

function getPostgresErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("cause" in error) return getPostgresErrorCode(error.cause);
  return undefined;
}

export const jobController = {
  getJobs: async (c: Context) => {
    try {
      const data = await jobService.getAllJobs();

      return c.json({
        success: true,
        message: "Jobs retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get jobs error:", error);

      return c.json(
        {
          success: false,
          message: "Failed to retrieve jobs",
        },
        500,
      );
    }
  },

  getJobById: async (c: Context) => {
    try {
      const jobsId = Number(c.req.param("id"));
      const data = await jobService.getJobById(jobsId);

      if (!data) {
        return c.json(
          {
            success: false,
            message: "Job not found",
          },
          404,
        );
      }

      return c.json({
        success: true,
        message: "Job retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get job by ID error:", error);

      return c.json(
        {
          success: false,
          message: "Internal server error",
        },
        500,
      );
    }
  },

  createJob: async (c: Context) => {
    try {
      const body: unknown = await c.req.json();
      if (!body || typeof body !== "object") {
        return c.json(
          {
            success: false,
            message: "A valid job payload is required",
          },
          400,
        );
      }

      const { id, title, description, requirements } = body as Record<
        string,
        unknown
      >;
      if (
        typeof id !== "string" ||
        !id.trim() ||
        typeof title !== "string" ||
        !title.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !Array.isArray(requirements) ||
        requirements.some(
          (requirement) =>
            !requirement ||
            typeof requirement !== "object" ||
            typeof requirement.description !== "string" ||
            !requirement.description.trim() ||
            (requirement.type !== "must" && requirement.type !== "nice"),
        )
      ) {
        return c.json(
          {
            success: false,
            message:
              "Job ID, title, description, and valid requirements are required",
          },
          400,
        );
      }

      const data = await jobService.createJob({
        id: id.trim(),
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.map((requirement) => ({
          description: requirement.description.trim(),
          type: requirement.type,
        })),
      });

      return c.json({
        success: true,
        message: "Job created successfully",
        data,
      });
    } catch (error) {
      console.error("Create job error:", error);

      if (getPostgresErrorCode(error) === "23505") {
        return c.json(
          { success: false, message: "Job ID sudah digunakan." },
          409,
        );
      }

      if (error instanceof SyntaxError) {
        return c.json(
          { success: false, message: "Request body harus berupa JSON valid." },
          400,
        );
      }

      return c.json(
        {
          success: false,
          message: "Failed to create job",
        },
        500,
      );
    }
  },
};
