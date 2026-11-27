import { Hono } from "hono";
import { applicationController } from "../controllers/application.controller.js";

const applicationRoute = new Hono();

applicationRoute.get("/:id", applicationController.getApplicationById);
applicationRoute.get("/", applicationController.getAllApplications);
applicationRoute.post("/", applicationController.createApplication);

export default applicationRoute;
