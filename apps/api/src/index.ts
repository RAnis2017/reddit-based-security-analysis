import cors from "cors";
import express from "express";

import { env } from "./config/env.js";

const app = express();

app.use(
  cors({
    origin: env.WEB_ORIGIN
  })
);
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({
    service: "reddit-security-analysis-api",
    region: env.DEFAULT_REGION,
    status: "ok"
  });
});

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
