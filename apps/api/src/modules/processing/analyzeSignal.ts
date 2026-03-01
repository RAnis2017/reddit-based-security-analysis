import {
  EntityType,
  EvidenceType,
  PriorityBand,
  ReviewStatus,
  SourceTier
} from "@prisma/client";

import type { RedditComment, RedditPost } from "../ingestion/redditClient.js";
import {
  cyberContextTerms,
  sectorKeywords,
  threatCatalog,
  uaeOrganizations,
  uaeSignals
} from "./threatCatalog.js";

type ExtractedEntityDraft = {
  confidence: number;
  entityType: EntityType;
  metadata?: string;
  normalizedValue: string;
  rawValue: string;
  spanText?: string;
};

type EvidenceDraft = {
  evidenceStrength: number;
  evidenceType: EvidenceType;
  metadata?: string;
  snippet: string;
};

type AnalysisInput = {
  comments: RedditComment[];
  post: RedditPost;
  sourceTier: SourceTier;
};

type ScoreBreakdownDraft = {
  authorReputationScore: number;
  contradictionPenalty: number;
  corroborationScore: number;
  cyberLanguageScore: number;
  duplicatePenalty: number;
  evidenceDensityScore: number;
  externalAlignmentScore: number;
  finalConfidenceScore: number;
  memePenalty: number;
  noveltyScore: number;
  rationaleText: string;
  recencyScore: number;
  sarcasmPenalty: number;
  sourceQualityScore: number;
};

type AlertDraft = {
  confidenceScore: number;
  corroborationCount: number;
  noveltyScore: number;
  priorityBand: PriorityBand;
  regionalRelevanceScore: number;
  reviewStatus: ReviewStatus;
  sectorRelevanceScore: number;
  severityScore: number;
  sourceCount: number;
  urgencyScore: number;
  whySurfaced: string;
};

export type CaseAnalysis = {
  affectedEntitiesJson: string;
  alert: AlertDraft;
  caseStatus: "machine_prioritized" | "open";
  entities: ExtractedEntityDraft[];
  evidence: EvidenceDraft[];
  primaryRegion: string;
  primarySector: string | null;
  scoreBreakdown: ScoreBreakdownDraft;
  summaries: {
    analyst: string;
    executive: string;
    title: string;
    whyItMatters: string;
  };
  threatCategory: string;
};

function normalize(text: string): string {
  return text.toLowerCase();
}

function detectLanguage(text: string): string {
  return /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = normalize(text);
  const normalizedKeyword = normalize(keyword);

  if (normalizedKeyword.includes(".") || normalizedKeyword.includes("-") || normalizedKeyword.includes(" ")) {
    return normalizedText.includes(normalizedKeyword);
  }

  const pattern = new RegExp(`\\b${escapeRegex(normalizedKeyword)}\\b`, "i");
  return pattern.test(text);
}

function selectThreatCategory(text: string) {
  const ranked = threatCatalog
    .map((item) => ({
      ...item,
      matches: item.keywords.filter((keyword) => containsKeyword(text, keyword))
    }))
    .filter((item) => item.matches.length > 0)
    .sort((left, right) => right.matches.length - left.matches.length);

  if (ranked.length === 0) {
    return {
      category: "security discussion",
      matchedKeywords: [] as string[],
      severityBase: 45
    };
  }

  return {
    category: ranked[0].category,
    matchedKeywords: ranked[0].matches,
    severityBase: ranked[0].severityBase
  };
}

function selectPrimarySector(text: string): string | null {
  const scored = Object.entries(sectorKeywords)
    .map(([sector, keywords]) => ({
      sector,
      score: keywords.filter((keyword) => containsKeyword(text, keyword)).length
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score);

  return scored[0]?.sector ?? null;
}

function detectRegion(text: string) {
  const matches = uaeSignals.filter((keyword) => containsKeyword(text, keyword));

  return {
    matches,
    primaryRegion: matches.length > 0 ? "UAE" : "Global",
    regionalRelevanceScore: clampScore(matches.length * 18 + (containsKeyword(text, ".ae") ? 12 : 0))
  };
}

function buildEntityMetadata(reason: string, matches: string[]) {
  return JSON.stringify({
    matches,
    reason
  });
}

function extractEntities(text: string, primarySector: string | null, regionMatches: string[]) {
  const entities: ExtractedEntityDraft[] = [];
  const unique = new Set<string>();

  const cveMatches = text.match(/CVE-\d{4}-\d{4,7}/gi) ?? [];
  for (const cve of cveMatches) {
    const key = `cve:${cve.toUpperCase()}`;
    if (unique.has(key)) {
      continue;
    }

    unique.add(key);
    entities.push({
      entityType: EntityType.cve,
      rawValue: cve,
      normalizedValue: cve.toUpperCase(),
      confidence: 0.96,
      spanText: cve
    });
  }

  const aeDomains = text.match(/\b[a-z0-9.-]+\.ae\b/gi) ?? [];
  for (const domain of aeDomains) {
    const key = `org:${domain.toLowerCase()}`;
    if (unique.has(key)) {
      continue;
    }

    unique.add(key);
    entities.push({
      entityType: EntityType.organization,
      rawValue: domain,
      normalizedValue: domain.toLowerCase(),
      confidence: 0.85,
      spanText: domain,
      metadata: buildEntityMetadata("ae-domain", [domain])
    });
  }

  for (const organization of uaeOrganizations) {
    if (!containsKeyword(text, organization)) {
      continue;
    }

    const key = `org:${organization}`;
    if (unique.has(key)) {
      continue;
    }

    unique.add(key);
    entities.push({
      entityType: EntityType.organization,
      rawValue: organization,
      normalizedValue: organization,
      confidence: 0.8,
      metadata: buildEntityMetadata("uae-watchlist-hit", [organization]),
      spanText: organization
    });
  }

  for (const match of regionMatches) {
    const key = `geo:${match}`;
    if (unique.has(key)) {
      continue;
    }

    unique.add(key);
    entities.push({
      entityType: EntityType.geography,
      rawValue: match,
      normalizedValue: match.toUpperCase() === "UAE" ? "UAE" : match,
      confidence: 0.88,
      metadata: buildEntityMetadata("regional-hit", [match]),
      spanText: match
    });
  }

  if (primarySector) {
    entities.push({
      entityType: EntityType.sector,
      rawValue: primarySector,
      normalizedValue: primarySector,
      confidence: 0.73,
      metadata: buildEntityMetadata("sector-match", [primarySector])
    });
  }

  return entities;
}

function detectCyberContext(text: string) {
  return cyberContextTerms.filter((term) => containsKeyword(text, term));
}

function createEvidence(post: RedditPost, comments: RedditComment[], categoryKeywords: string[]) {
  const evidence: EvidenceDraft[] = [];

  evidence.push({
    evidenceType: EvidenceType.claim,
    evidenceStrength: 0.8,
    snippet: [post.title, post.selftext].filter(Boolean).join(" ").slice(0, 320)
  });

  const corroboratingComments = comments
    .filter((comment) =>
      categoryKeywords.some((keyword) => normalize(comment.body).includes(keyword))
    )
    .slice(0, 3);

  for (const comment of corroboratingComments) {
    evidence.push({
      evidenceType: EvidenceType.corroboration,
      evidenceStrength: 0.66,
      snippet: comment.body.slice(0, 280)
    });
  }

  const contradictionComments = comments
    .filter((comment) => /\b(fake|debunk|repost|old news|not true)\b/i.test(comment.body))
    .slice(0, 2);

  for (const comment of contradictionComments) {
    evidence.push({
      evidenceType: EvidenceType.contradiction,
      evidenceStrength: 0.64,
      metadata: JSON.stringify({ reason: "comment-contradiction" }),
      snippet: comment.body.slice(0, 280)
    });
  }

  return evidence;
}

export function analyzeSignal({ comments, post, sourceTier }: AnalysisInput): CaseAnalysis {
  const combinedText = [post.title, post.selftext, ...comments.map((comment) => comment.body)]
    .filter(Boolean)
    .join("\n");
  const { category, matchedKeywords, severityBase } = selectThreatCategory(combinedText);
  const cyberContextMatches = detectCyberContext(combinedText);
  const region = detectRegion(combinedText);
  const primarySector = selectPrimarySector(combinedText);
  const entities = extractEntities(combinedText, primarySector, region.matches);
  const evidence = createEvidence(post, comments, matchedKeywords);
  const cveHits = entities.filter((entity) => entity.entityType === EntityType.cve).length;
  const hasConcreteCyberSignal =
    matchedKeywords.length > 0 || cveHits > 0 || cyberContextMatches.length >= 2;
  const ageHours = (Date.now() - post.created_utc * 1000) / 3_600_000;
  const contradictionPenalty = comments.some((comment) =>
    /\b(fake|debunk|repost|old news|not true)\b/i.test(comment.body)
  )
    ? 18
    : 0;
  const sarcasmPenalty = comments.some((comment) => /\b\/s\b/i.test(comment.body)) ? 10 : 0;
  const memePenalty = /\b(meme|shitpost|lol|lmao)\b/i.test(combinedText) ? 12 : 0;
  const sourceQualityScore =
    sourceTier === SourceTier.tier_1 ? 84 : sourceTier === SourceTier.tier_2 ? 72 : 58;
  const cyberLanguageScore = hasConcreteCyberSignal
    ? clampScore(24 + matchedKeywords.length * 16 + cyberContextMatches.length * 10 + cveHits * 18)
    : 8;
  const evidenceDensityScore = hasConcreteCyberSignal
    ? clampScore(24 + evidence.length * 13 + entities.length * 6)
    : clampScore(10 + evidence.length * 3);
  const corroborationScore = clampScore(24 + Math.min(comments.length, 8) * 7);
  const recencyScore = clampScore(100 - ageHours * 3.5);
  const externalAlignmentScore = clampScore(
    (entities.some((entity) => entity.entityType === EntityType.cve) ? 30 : 0) +
      (matchedKeywords.length > 0 ? 18 : 0) +
      (cyberContextMatches.length >= 2 ? 14 : 0)
  );
  const authorReputationScore = clampScore(30 + Math.max(0, Math.min(post.score, 40)));
  const noveltyScore = clampScore(ageHours < 24 ? 82 : ageHours < 72 ? 64 : 42);
  const weightedConfidence = clampScore(
    sourceQualityScore * 0.2 +
      cyberLanguageScore * 0.15 +
      evidenceDensityScore * 0.2 +
      corroborationScore * 0.2 +
      recencyScore * 0.1 +
      externalAlignmentScore * 0.1 +
      authorReputationScore * 0.05 -
      contradictionPenalty -
      sarcasmPenalty -
      memePenalty
  );
  const finalConfidenceScore = hasConcreteCyberSignal
    ? weightedConfidence
    : Math.min(weightedConfidence, 20);
  const severityScore = clampScore(
    (hasConcreteCyberSignal ? severityBase : 10) +
      (primarySector === "banking and financial services" ? 8 : 0) +
      (region.primaryRegion === "UAE" && hasConcreteCyberSignal ? 4 : 0)
  );
  const urgencyScore = clampScore(
    (hasConcreteCyberSignal ? 48 : 8) +
      (ageHours < 24 ? 24 : 12) +
      (matchedKeywords.includes("phishing") || matchedKeywords.includes("smishing") ? 10 : 0) +
      (hasConcreteCyberSignal ? Math.min(comments.length * 4, 18) : 0)
  );
  const sectorRelevanceScore = clampScore(primarySector && hasConcreteCyberSignal ? 76 : 10);
  const priorityBand =
    severityScore >= 85 || urgencyScore >= 85
      ? PriorityBand.critical
      : severityScore >= 70 || urgencyScore >= 72
        ? PriorityBand.high
        : severityScore >= 55
          ? PriorityBand.medium
          : PriorityBand.low;
  const reviewStatus =
    finalConfidenceScore >= 70 ? ReviewStatus.machine_prioritized : ReviewStatus.unreviewed;
  const whySurfaced = [
    hasConcreteCyberSignal ? null : "suppressed: insufficient cyber evidence",
    matchedKeywords.length > 0 ? `${matchedKeywords.length} cyber-signal keyword hits` : null,
    cyberContextMatches.length > 0 ? `${cyberContextMatches.length} cyber-context hits` : null,
    region.primaryRegion === "UAE" && hasConcreteCyberSignal ? "direct UAE relevance" : null,
    evidence.length > 1 ? `${evidence.length} supporting snippets` : null,
    finalConfidenceScore >= 70 ? "confidence above priority threshold" : "kept below priority threshold"
  ]
    .filter(Boolean)
    .join("; ");
  const rationaleText = [
    `Source tier contributed ${sourceQualityScore}/100.`,
    `Cyber-language strength scored ${cyberLanguageScore}/100 from matched threat vocabulary and context terms.`,
    `Evidence density scored ${evidenceDensityScore}/100 across ${evidence.length} snippets and ${entities.length} entities.`,
    hasConcreteCyberSignal
      ? `${matchedKeywords.length} direct threat matches and ${cyberContextMatches.length} cyber-context matches were detected.`
      : `No direct cyber signal was detected, so confidence was capped.`,
    contradictionPenalty > 0 ? `Contradiction penalty applied at ${contradictionPenalty}.` : null,
    memePenalty > 0 ? `Meme penalty applied at ${memePenalty}.` : null
  ]
    .filter(Boolean)
    .join(" ");

  const analystSummary = `${hasConcreteCyberSignal ? category : "non-cyber discussion"} chatter from r/${post.subreddit} matched ${matchedKeywords.length} notable signal${
    matchedKeywords.length === 1 ? "" : "s"
  } and ${region.primaryRegion === "UAE" && hasConcreteCyberSignal ? "shows UAE relevance." : "is currently scoped as global or suppressed."}`;
  const executiveSummary =
    !hasConcreteCyberSignal
      ? `This discussion was suppressed because it lacks concrete cyber-threat indicators.`
      : region.primaryRegion === "UAE"
      ? `Potential ${category} affecting UAE-linked users or brands requires analyst review.`
      : `Potential ${category} surfaced from Reddit discussion and is ready for analyst triage.`;
  const title =
    !hasConcreteCyberSignal
      ? `suppressed non-cyber discussion from Reddit`
      : region.primaryRegion === "UAE"
      ? `${category} signal with UAE relevance`
      : `${category} signal from Reddit`;
  const whyItMatters =
    !hasConcreteCyberSignal
      ? `The source mentions regional terms but does not provide enough cyber evidence to qualify as a threat case.`
      : region.primaryRegion === "UAE"
      ? `The discussion references UAE-specific terms or organizations, which makes it suitable for the default regional queue.`
      : `The discussion is cyber-relevant but does not yet have strong UAE indicators.`;

  return {
    threatCategory: hasConcreteCyberSignal ? category : "non-cyber discussion",
    primaryRegion: hasConcreteCyberSignal ? region.primaryRegion : "Global",
    primarySector: hasConcreteCyberSignal ? primarySector : null,
    affectedEntitiesJson: JSON.stringify(
      entities
        .filter((entity) => entity.entityType === EntityType.organization || entity.entityType === EntityType.geography)
        .map((entity) => entity.normalizedValue)
    ),
    entities,
    evidence,
    summaries: {
      analyst: analystSummary,
      executive: executiveSummary,
      title,
      whyItMatters
    },
    caseStatus: finalConfidenceScore >= 70 ? "machine_prioritized" : "open",
    scoreBreakdown: {
      sourceQualityScore,
      authorReputationScore,
      cyberLanguageScore,
      evidenceDensityScore,
      corroborationScore,
      recencyScore,
      externalAlignmentScore,
      noveltyScore,
      contradictionPenalty,
      memePenalty,
      sarcasmPenalty,
      duplicatePenalty: 0,
      finalConfidenceScore,
      rationaleText
    },
    alert: {
      confidenceScore: finalConfidenceScore,
      severityScore,
      urgencyScore,
      noveltyScore,
      regionalRelevanceScore: region.regionalRelevanceScore,
      sectorRelevanceScore,
      priorityBand,
      whySurfaced,
      corroborationCount: evidence.filter((item) => item.evidenceType === EvidenceType.corroboration).length,
      sourceCount: 1,
      reviewStatus
    }
  };
}

export function detectItemLanguage(text: string): string {
  return detectLanguage(text);
}
