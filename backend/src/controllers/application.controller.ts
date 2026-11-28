import type { Context } from "hono";
import { applicationService } from "../services/application.service.js";
import { updateApplicationStatusSchema } from "../schemas/application.schema.js";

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

  getApplicationsByEmail: async (c: Context) => {
    try {
      const body = await c.req.json<{ email?: string }>();
      const email = body.email?.trim();

      if (!email) {
        return c.json(
          {
            success: false,
            message: "Email is required",
          },
          400,
        );
      }

      const applications =
        await applicationService.getApplicationsByEmail(email);

      if (!applications || applications.length === 0) {
        return c.json(
          {
            success: false,
            message: "No applications found for the provided email",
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
      console.error("Get applications by email error:", error);

      return c.json(
        {
          success: false,
          message: "Internal server error",
        },
        500,
      );
    }
  },

  createApplication: async (c: Context) => {
    try {
      const formData = await c.req.formData();

      const jobsIdValue = formData.get("jobsId");
      const name = formData.get("name");
      const email = formData.get("email");
      const cv = formData.get("cv");

      if (
        typeof jobsIdValue !== "string" ||
        typeof name !== "string" ||
        typeof email !== "string" ||
        !(cv instanceof File)
      ) {
        return c.json(
          {
            success: false,
            message: "Please provide jobsId, name, email, and CV",
          },
          400,
        );
      }

      const jobsId = Number(jobsIdValue);
      if (!Number.isInteger(jobsId) || jobsId <= 0) {
        return c.json(
          { success: false, message: "Invalid jobsId" },
          400,
        );
      }

      const application = await applicationService.createApplication({
        jobsId,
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

  updateApplicationStatus: async (c: Context) => {
    try {
      const id = Number(c.req.param("id"));

      if (!Number.isInteger(id) || id <= 0) {
        return c.json(
          {
            success: false,
            message: "Invalid application ID",
          },
          400,
        );
      }

      const body = await c.req.json();
      const validation = updateApplicationStatusSchema.safeParse(body);

      if (!validation.success) {
        return c.json(
          {
            success: false,
            message: "Invalid status",
            errors: validation.error.issues,
          },
          400,
        );
      }

      const application = await applicationService.updateApplicationStatus(
        id,
        validation.data.status,
      );

      if (!application) {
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
          message: "Application status updated successfully",
          data: application,
        },
        200,
      );
    } catch (error) {
      console.error("Update application status error:", error);

      return c.json(
        {
          success: false,
          message: "Internal server error",
        },
        500,
      );
    }
  },

  downloadApplicationCV: async (c: Context) => {
    try {
      const id = Number(c.req.param("id"));

      if (!Number.isInteger(id) || id <= 0) {
        return c.json(
          {
            success: false,
            message: "Invalid application ID",
          },
          400,
        );
      }

      const result = await applicationService.getApplicationCV(id);

      return new Response(new Uint8Array(result.file), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${result.fileName}"`,
          "Content-Length": String(result.file.length),
        },
      });
    } catch (error) {
      console.error("Download CV error:", error);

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
        error instanceof Error &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return c.json(
          {
            success: false,
            message: "CV file not found",
          },
          404,
        );
      }

      return c.json(
        {
          success: false,
          message: "Internal server error",
        },
        500,
      );
    }
  },
};
