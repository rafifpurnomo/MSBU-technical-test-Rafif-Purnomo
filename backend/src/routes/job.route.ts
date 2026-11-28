import { Hono } from "hono";
import { jobController } from "../controllers/job.controller.js";

const jobRoute = new Hono();

jobRoute.get("/", jobController.getJobs);
jobRoute.get("/:id", jobController.getJobById);
jobRoute.post("/", jobController.createJob);

export default jobRoute;
