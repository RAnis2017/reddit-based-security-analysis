import { Router } from "express";

import { prisma } from "../../lib/prisma.js";

export const sourceRouter = Router();

sourceRouter.get("/", async (_request, response, next) => {
  try {
    const sources = await prisma.source.findMany({
      orderBy: [{ priorityLevel: "asc" }, { subreddit: "asc" }]
    });

    response.json(sources);
  } catch (error) {
    next(error);
  }
});
