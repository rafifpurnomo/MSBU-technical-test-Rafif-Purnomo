import type { Context } from "hono";
import { analysisService } from "../services/analysis.service.js";

export const analysisController = {
  retryAnalysis: async (c: Context) => {
    try {
      const applicationId = Number(c.req.param("applicationId"));

      // Validate application ID
      if (!Number.isInteger(applicationId) || applicationId <= 0) {
        return c.json(
          {
            success: false,
            message: "Invalid application ID",
          },
          400,
        );
      }

      const result = await analysisService.retryAnalysis(applicationId);

      return c.json(
        {
          success: true,
          message: "CV analysis completed successfully",
          data: result,
        },
        200,
      );
    } catch (error) {
      console.error("Retry analysis error:", error);

      const message =
        error instanceof Error ? error.message : "Internal server error";

      if (message === "Application not found") {
        return c.json(
          {
            success: false,
            message,
          },
          404,
        );
      }

      if (
        message.startsWith("Cannot retry analysis") ||
        message === "Analysis is already being processed"
      ) {
        return c.json(
          {
            success: false,
            message,
          },
          409,
        );
      }

      return c.json(
        {
          success: false,
          message: "Failed to analyze candidate CV",
        },
        500,
      );
    }
  },
};
