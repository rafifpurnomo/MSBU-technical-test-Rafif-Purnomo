import { Hono } from "hono";
import { applicationController } from "../controllers/application.controller.js";

const applicationRoute = new Hono();

applicationRoute.get("/:id", applicationController.getApplicationById);
applicationRoute.get("/", applicationController.getAllApplications);
applicationRoute.post("/search", applicationController.getApplicationsByEmail);
applicationRoute.post("/", applicationController.createApplication);
applicationRoute.patch(
  "/:id/status",
  applicationController.updateApplicationStatus,
);
applicationRoute.get("/:id/cv", applicationController.downloadApplicationCV);

export default applicationRoute;
