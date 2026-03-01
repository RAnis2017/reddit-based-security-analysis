import { SourceTier } from "@prisma/client";

export type CuratedSource = {
  priorityLevel: number;
  sourceTier: SourceTier;
  subreddit: string;
};

export const curatedSources: CuratedSource[] = [
  { subreddit: "cybersecurity", sourceTier: SourceTier.tier_1, priorityLevel: 1 },
  { subreddit: "netsec", sourceTier: SourceTier.tier_1, priorityLevel: 1 },
  { subreddit: "blueteamsec", sourceTier: SourceTier.tier_1, priorityLevel: 1 },
  { subreddit: "scams", sourceTier: SourceTier.tier_2, priorityLevel: 2 },
  { subreddit: "phishing", sourceTier: SourceTier.tier_2, priorityLevel: 2 },
  { subreddit: "privacy", sourceTier: SourceTier.tier_2, priorityLevel: 3 },
  { subreddit: "dubai", sourceTier: SourceTier.tier_3, priorityLevel: 3 },
  { subreddit: "UAE", sourceTier: SourceTier.tier_3, priorityLevel: 3 }
];
