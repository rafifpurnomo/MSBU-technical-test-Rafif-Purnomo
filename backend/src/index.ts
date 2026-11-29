import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import analysisRoute from "./routes/analysis.route.js";
import { cors } from "hono/cors";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    allowMethods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);
app.route("/api/jobs", jobRoute);
app.route("/api/applications", applicationRoute);
app.route("/api/analyses", analysisRoute);

const port = Number(process.env.PORT);

serve(
  {
    fetch: app.fetch,
    port,
    hostname: "0.0.0.0",
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
