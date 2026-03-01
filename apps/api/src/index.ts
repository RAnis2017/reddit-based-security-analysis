import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import { alertRouter } from "./modules/alerts/alertRouter.js";
import { caseRouter } from "./modules/cases/caseRouter.js";
import { ingestionRouter } from "./modules/ingestion/ingestionRouter.js";
import { syncCuratedSources } from "./modules/ingestion/redditIngestionService.js";
import { sourceRouter } from "./modules/sources/sourceRouter.js";

const app = express();

async function bootstrap() {
  await syncCuratedSources();

  app.use(
    cors({
      origin: env.WEB_ORIGIN
    })
  );
  app.use(express.json());

  app.get("/api/health", async (_request, response) => {
    const [sources, cases, alerts] = await Promise.all([
      prisma.source.count(),
      prisma.case.count(),
      prisma.alert.count()
    ]);

    response.json({
      service: "reddit-security-analysis-api",
      region: env.DEFAULT_REGION,
      status: "ok",
      sources,
      cases,
      alerts
    });
  });

  app.use("/api/alerts", alertRouter);
  app.use("/api/cases", caseRouter);
  app.use("/api/ingestion", ingestionRouter);
  app.use("/api/sources", sourceRouter);

  app.use(
    (
      error: Error,
      _request: express.Request,
      response: express.Response,
      _next: express.NextFunction
    ) => {
      response.status(500).json({
        message: error.message
      });
    }
  );

  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
