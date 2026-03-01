import { Router } from "express";

import { prisma } from "../../lib/prisma.js";

export const caseRouter = Router();

caseRouter.get("/:caseId", async (request, response, next) => {
  try {
    const caseRecord = await prisma.case.findUnique({
      where: {
        id: request.params.caseId
      },
      include: {
        alert: true,
        entities: true,
        evidence: true,
        redditItems: {
          include: {
            redditItem: {
              include: {
                source: true
              }
            }
          }
        },
        scoreBreakdown: true
      }
    });

    if (!caseRecord) {
      response.status(404).json({
        message: "Case not found"
      });
      return;
    }

    response.json({
      id: caseRecord.id,
      title: caseRecord.title,
      threatCategory: caseRecord.threatCategory,
      summaryAnalyst: caseRecord.summaryAnalyst,
      summaryExecutive: caseRecord.summaryExecutive,
      whyItMatters: caseRecord.whyItMatters,
      firstSeenAt: caseRecord.firstSeenAt,
      lastUpdatedAt: caseRecord.lastUpdatedAt,
      primaryRegion: caseRecord.primaryRegion,
      primarySector: caseRecord.primarySector,
      affectedEntities: caseRecord.affectedEntitiesJson
        ? JSON.parse(caseRecord.affectedEntitiesJson)
        : [],
      entities: caseRecord.entities,
      evidence: caseRecord.evidence,
      scoreBreakdown: caseRecord.scoreBreakdown,
      alert: caseRecord.alert,
      sources: caseRecord.redditItems.map((link) => ({
        itemId: link.redditItem.id,
        externalId: link.redditItem.externalId,
        itemType: link.redditItem.itemType,
        title: link.redditItem.title,
        bodyText: link.redditItem.bodyText,
        permalink: link.redditItem.permalink,
        subreddit: link.redditItem.subreddit,
        sourceTier: link.redditItem.source.sourceTier,
        createdAt: link.redditItem.createdAt
      }))
    });
  } catch (error) {
    next(error);
  }
});
