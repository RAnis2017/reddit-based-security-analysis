import { Router } from "express";
import { ReviewStatus } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";

export const alertRouter = Router();

alertRouter.get("/", async (request, response, next) => {
  try {
    const region = typeof request.query.region === "string" ? request.query.region : "UAE";
    const minConfidence = Number(request.query.minConfidence ?? 0);

    const alerts = await prisma.alert.findMany({
      where: {
        confidenceScore: {
          gte: Number.isNaN(minConfidence) ? 0 : minConfidence
        },
        case: region === "Global" ? undefined : { primaryRegion: region }
      },
      include: {
        case: {
          include: {
            scoreBreakdown: true
          }
        }
      },
      orderBy: [
        { confidenceScore: "desc" },
        { urgencyScore: "desc" },
        { updatedAt: "desc" }
      ],
      take: 50
    });

    response.json(
      alerts.map((alert) => ({
        id: alert.id,
        caseId: alert.caseId,
        title: alert.case.title,
        summary: alert.case.summaryAnalyst,
        threatCategory: alert.case.threatCategory,
        confidenceScore: alert.confidenceScore,
        severityScore: alert.severityScore,
        urgencyScore: alert.urgencyScore,
        regionalRelevanceScore: alert.regionalRelevanceScore,
        sectorRelevanceScore: alert.sectorRelevanceScore,
        priorityBand: alert.priorityBand,
        reviewStatus: alert.reviewStatus,
        whySurfaced: alert.whySurfaced,
        sourceCount: alert.sourceCount,
        corroborationCount: alert.corroborationCount,
        firstSeenAt: alert.case.firstSeenAt,
        lastUpdatedAt: alert.updatedAt,
        primaryRegion: alert.case.primaryRegion,
        primarySector: alert.case.primarySector,
        affectedEntities: alert.case.affectedEntitiesJson
          ? JSON.parse(alert.case.affectedEntitiesJson)
          : [],
        isPriority:
          alert.reviewStatus === ReviewStatus.machine_prioritized || alert.confidenceScore >= 70,
        rationale: alert.case.scoreBreakdown?.rationaleText ?? null
      }))
    );
  } catch (error) {
    next(error);
  }
});
