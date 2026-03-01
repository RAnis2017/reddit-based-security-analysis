import { Router } from "express";
import { z } from "zod";

import { runIngestion } from "./redditIngestionService.js";

const requestSchema = z.object({
  commentsPerPost: z.number().int().min(1).max(50).optional(),
  limit: z.number().int().min(1).max(25).optional(),
  subreddits: z.array(z.string().min(1)).optional()
});

export const ingestionRouter = Router();

ingestionRouter.post("/run", async (request, response, next) => {
  try {
    const payload = requestSchema.parse(request.body ?? {});
    const summary = await runIngestion(payload);
    response.status(202).json(summary);
  } catch (error) {
    next(error);
  }
});
