import type { Context } from "hono";
import { applicationService } from "../services/application.service.js";

export const applicationController = {
  getAllApplications: async (c: Context) => {
    try {
      const applications = await applicationService.getAllApplications();
      if (!applications || applications.length === 0) {
        return c.json(
          {
            success: false,
            message: "No applications found",
          },
          404,
        );
      }

      return c.json(
        {
          success: true,
          message: "Applications retrieved successfully",
          data: applications,
        },
        200,
      );
    } catch (error) {
      console.error("Get all applications error:", error);

      const message =
        error instanceof Error ? error.message : "Internal server error";

      return c.json(
        {
          success: false,
          message,
        },
        500,
      );
    }
  },

  getApplicationById: async (c: Context) => {
    try {
      const id = c.req.param("id");
      const application = await applicationService.getApplicationById(
        Number(id),
      );

      if (!application || Object.keys(application).length === 0) {
        return c.json(
          {
            success: false,
            message: "Application not found",
          },
          404,
        );
      }

      return c.json(
        {
          success: true,
          message: "Application retrieved successfully",
          data: application,
        },
        200,
      );
    } catch (error) {
      console.error("Get application by ID error:", error);

      const message =
        error instanceof Error ? error.message : "Internal server error";

      return c.json(
        {
          success: false,
          message,
        },
        500,
      );
    }
  },

  createApplication: async (c: Context) => {
    try {
      const formData = await c.req.formData();

      const jobId = formData.get("jobId");
      const name = formData.get("name");
      const email = formData.get("email");
      const cv = formData.get("cv");

      if (
        typeof jobId !== "string" ||
        typeof name !== "string" ||
        typeof email !== "string" ||
        !(cv instanceof File)
      ) {
        return c.json(
          {
            success: false,
            message: "Please provide jobId, name, email, and CV",
          },
          400,
        );
      }

      const application = await applicationService.createApplication({
        jobId,
        name,
        email,
        cv,
      });

      return c.json(
        {
          success: true,
          message: "Application submitted successfully",
          data: application,
        },
        200,
      );
    } catch (error) {
      console.error("Create application error:", error);

      const message =
        error instanceof Error ? error.message : "Internal server error";

      const isValidationError = [
        "required",
        "not found",
        "PDF",
        "pdf",
        "Scanned",
      ].some((keyword) => message.includes(keyword));

      return c.json(
        {
          success: false,
          message,
        },
        isValidationError ? 400 : 500,
      );
    }
  },
};
