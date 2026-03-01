export type HealthResponse = {
  alerts: number;
  cases: number;
  region: string;
  service: string;
  sources: number;
  status: string;
};

export type AlertSummary = {
  affectedEntities: string[];
  caseId: string;
  confidenceScore: number;
  corroborationCount: number;
  firstSeenAt: string;
  id: string;
  isPriority: boolean;
  lastUpdatedAt: string;
  primaryRegion: string | null;
  primarySector: string | null;
  priorityBand: string;
  rationale: string | null;
  regionalRelevanceScore: number;
  reviewStatus: string;
  sectorRelevanceScore: number;
  severityScore: number;
  sourceCount: number;
  summary: string | null;
  threatCategory: string;
  title: string;
  urgencyScore: number;
  whySurfaced: string;
};

export type CaseDetail = {
  affectedEntities: string[];
  alert: {
    confidenceScore: number;
    priorityBand: string;
    regionalRelevanceScore: number;
    severityScore: number;
    urgencyScore: number;
    whySurfaced: string;
  } | null;
  entities: Array<{
    confidence: number;
    entityType: string;
    normalizedValue: string;
  }>;
  evidence: Array<{
    evidenceStrength: number;
    evidenceType: string;
    snippet: string;
  }>;
  firstSeenAt: string;
  id: string;
  lastUpdatedAt: string;
  primaryRegion: string | null;
  primarySector: string | null;
  scoreBreakdown: {
    rationaleText: string;
  } | null;
  sources: Array<{
    bodyText: string;
    createdAt: string;
    externalId: string;
    itemType: string;
    permalink: string;
    sourceTier: string;
    subreddit: string;
    title: string | null;
  }>;
  summaryAnalyst: string | null;
  summaryExecutive: string | null;
  threatCategory: string;
  title: string;
  whyItMatters: string | null;
};

export type IngestionRunRequest = {
  commentsPerPost?: number;
  limit?: number;
  subreddits?: string[];
};
