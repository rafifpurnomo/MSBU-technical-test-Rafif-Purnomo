import { Hono } from "hono";
import { analysisController } from "../controllers/analysis.controller.js";

const analysisRoute = new Hono();

analysisRoute.post("/:applicationId/retry", analysisController.retryAnalysis);

export default analysisRoute;
