import type { Context } from "hono";
import { jobService } from "../services/job.service.js";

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
};
