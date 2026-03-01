import { prisma } from "../lib/prisma.js";
import { runIngestion } from "../modules/ingestion/redditIngestionService.js";

function parseArguments(argv: string[]) {
  const values = new Map<string, string>();

  for (const arg of argv) {
    const [key, value] = arg.replace(/^--/, "").split("=");
    if (!key || !value) {
      continue;
    }

    values.set(key, value);
  }

  return {
    limit: values.get("limit") ? Number(values.get("limit")) : undefined,
    commentsPerPost: values.get("comments") ? Number(values.get("comments")) : undefined,
    subreddits: values.get("subreddits")?.split(",").map((item) => item.trim())
  };
}

const options = parseArguments(process.argv.slice(2));
const summary = await runIngestion(options);

console.log(JSON.stringify(summary, null, 2));

await prisma.$disconnect();
