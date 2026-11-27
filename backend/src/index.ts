import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";

const app = new Hono();

app.route("/api/jobs", jobRoute);
app.route("/api/applications", applicationRoute);

const port = Number(process.env.PORT);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
