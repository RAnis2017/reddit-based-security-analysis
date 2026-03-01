import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  REDDIT_USER_AGENT: z.string().min(1),
  DEFAULT_REGION: z.string().default("UAE"),
  WEB_ORIGIN: z.string().default("http://localhost:5173")
});

export const env = envSchema.parse(process.env);
