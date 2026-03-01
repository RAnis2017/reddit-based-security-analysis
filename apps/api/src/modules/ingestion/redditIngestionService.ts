import { CaseStatus, ItemType, type SourceTier } from "@prisma/client";
import type { Prisma } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { analyzeSignal, detectItemLanguage } from "../processing/analyzeSignal.js";
import { curatedSources } from "./curatedSources.js";
import {
  fetchPostComments,
  fetchSubredditPosts,
  type RedditComment,
  type RedditPost
} from "./redditClient.js";

type IngestionOptions = {
  commentsPerPost?: number;
  limit?: number;
  subreddits?: string[];
};

type IngestionSummary = {
  alertsCreated: number;
  casesUpserted: number;
  commentsProcessed: number;
  errors: string[];
  postsProcessed: number;
  sourcesProcessed: number;
};

function asDate(timestamp: number) {
  return new Date(timestamp * 1000);
}

function toPostPayload(sourceId: string, post: RedditPost): Prisma.RedditItemUncheckedCreateInput {
  return {
    externalId: post.name,
    itemType: ItemType.post,
    parentPostExternalId: post.name,
    authorName: null,
    authorCreatedAt: null,
    createdAt: asDate(post.created_utc),
    editedAt: null,
    deletedAt: null,
    permalink: `https://www.reddit.com${post.permalink}`,
    title: post.title,
    bodyText: post.selftext ?? "",
    language: detectItemLanguage([post.title, post.selftext].join(" ")),
    score: post.score,
    numComments: post.num_comments,
    subreddit: post.subreddit,
    sourceId,
    metadata: JSON.stringify({ url: post.url })
  };
}

function toCommentPayload(
  sourceId: string,
  post: RedditPost,
  comment: RedditComment
): Prisma.RedditItemUncheckedCreateInput {
  return {
    externalId: comment.name,
    itemType: ItemType.comment,
    parentPostExternalId: post.name,
    parentCommentExternalId: comment.parent_id.startsWith("t1_") ? comment.parent_id : null,
    authorName: null,
    authorCreatedAt: null,
    createdAt: asDate(comment.created_utc),
    editedAt: null,
    deletedAt: null,
    permalink: `https://www.reddit.com${comment.permalink}`,
    title: null,
    bodyText: comment.body ?? "",
    language: detectItemLanguage(comment.body ?? ""),
    score: comment.score,
    numComments: null,
    subreddit: comment.subreddit,
    sourceId,
    metadata: null
  };
}

async function loadSource(subreddit: string) {
  return prisma.source.findUniqueOrThrow({
    where: {
      subreddit
    },
    select: {
      id: true,
      sourceTier: true
    }
  });
}

async function persistThread(
  post: RedditPost,
  comments: RedditComment[],
  sourceId: string,
  sourceTier: SourceTier
) {
  const postRecord = await prisma.redditItem.upsert({
    where: {
      externalId: post.name
    },
    update: toPostPayload(sourceId, post),
    create: toPostPayload(sourceId, post)
  });

  const commentRecords = await Promise.all(
    comments.map((comment) =>
      prisma.redditItem.upsert({
        where: {
          externalId: comment.name
        },
        update: toCommentPayload(sourceId, post, comment),
        create: toCommentPayload(sourceId, post, comment)
      })
    )
  );

  const analysis = analyzeSignal({
    post,
    comments,
    sourceTier
  });

  const caseRecord = await prisma.case.upsert({
    where: {
      externalKey: `reddit-thread:${post.id}`
    },
    update: {
      title: analysis.summaries.title,
      threatCategory: analysis.threatCategory,
      caseStatus:
        analysis.caseStatus === "machine_prioritized"
          ? CaseStatus.machine_prioritized
          : CaseStatus.open,
      summaryAnalyst: analysis.summaries.analyst,
      summaryExecutive: analysis.summaries.executive,
      whyItMatters: analysis.summaries.whyItMatters,
      firstSeenAt: asDate(post.created_utc),
      lastUpdatedAt: new Date(),
      primaryRegion: analysis.primaryRegion,
      primarySector: analysis.primarySector,
      affectedEntitiesJson: analysis.affectedEntitiesJson,
      isNewEvent: true,
      isResurfacedEvent: false,
      isDuplicateCluster: false
    },
    create: {
      externalKey: `reddit-thread:${post.id}`,
      title: analysis.summaries.title,
      threatCategory: analysis.threatCategory,
      caseStatus:
        analysis.caseStatus === "machine_prioritized"
          ? CaseStatus.machine_prioritized
          : CaseStatus.open,
      summaryAnalyst: analysis.summaries.analyst,
      summaryExecutive: analysis.summaries.executive,
      whyItMatters: analysis.summaries.whyItMatters,
      firstSeenAt: asDate(post.created_utc),
      lastUpdatedAt: new Date(),
      primaryRegion: analysis.primaryRegion,
      primarySector: analysis.primarySector,
      affectedEntitiesJson: analysis.affectedEntitiesJson,
      isNewEvent: true,
      isResurfacedEvent: false,
      isDuplicateCluster: false
    }
  });

  await prisma.$transaction([
    prisma.caseRedditItem.deleteMany({
      where: { caseId: caseRecord.id }
    }),
    prisma.extractedEntity.deleteMany({
      where: { caseId: caseRecord.id }
    }),
    prisma.evidenceRecord.deleteMany({
      where: { caseId: caseRecord.id }
    })
  ]);

  const threadItems = [postRecord, ...commentRecords];

  if (threadItems.length > 0) {
    await prisma.caseRedditItem.createMany({
      data: threadItems.map((item) => ({
        caseId: caseRecord.id,
        redditItemId: item.id
      }))
    });
  }

  if (analysis.entities.length > 0) {
    await prisma.extractedEntity.createMany({
      data: analysis.entities.map((entity) => ({
        caseId: caseRecord.id,
        redditItemId: postRecord.id,
        entityType: entity.entityType,
        rawValue: entity.rawValue,
        normalizedValue: entity.normalizedValue,
        confidence: entity.confidence,
        spanText: entity.spanText ?? null,
        metadata: entity.metadata ?? null
      }))
    });
  }

  if (analysis.evidence.length > 0) {
    await prisma.evidenceRecord.createMany({
      data: analysis.evidence.map((item) => ({
        caseId: caseRecord.id,
        itemId: postRecord.id,
        evidenceType: item.evidenceType,
        snippet: item.snippet,
        evidenceStrength: item.evidenceStrength,
        metadata: item.metadata ?? null
      }))
    });
  }

  await prisma.scoreBreakdown.upsert({
    where: {
      caseId: caseRecord.id
    },
    update: {
      ...analysis.scoreBreakdown
    },
    create: {
      caseId: caseRecord.id,
      ...analysis.scoreBreakdown
    }
  });

  await prisma.alert.upsert({
    where: {
      caseId: caseRecord.id
    },
    update: {
      ...analysis.alert
    },
    create: {
      caseId: caseRecord.id,
      ...analysis.alert
    }
  });
}

export async function syncCuratedSources(subreddits?: string[]) {
  const selectedSources = curatedSources.filter(
    (source) => !subreddits?.length || subreddits.includes(source.subreddit)
  );

  await Promise.all(
    selectedSources.map((source) =>
      prisma.source.upsert({
        where: {
          subreddit: source.subreddit
        },
        update: {
          sourceTier: source.sourceTier,
          priorityLevel: source.priorityLevel,
          healthStatus: "active"
        },
        create: {
          subreddit: source.subreddit,
          sourceTier: source.sourceTier,
          priorityLevel: source.priorityLevel,
          healthStatus: "active"
        }
      })
    )
  );

  return selectedSources;
}

export async function runIngestion(options: IngestionOptions = {}): Promise<IngestionSummary> {
  const limit = options.limit ?? 5;
  const commentsPerPost = options.commentsPerPost ?? 12;
  const selectedSources = await syncCuratedSources(options.subreddits);
  const summary: IngestionSummary = {
    sourcesProcessed: 0,
    postsProcessed: 0,
    commentsProcessed: 0,
    casesUpserted: 0,
    alertsCreated: 0,
    errors: []
  };

  for (const source of selectedSources) {
    summary.sourcesProcessed += 1;

    try {
      const posts = await fetchSubredditPosts(source.subreddit, limit);
      const sourceRecord = await loadSource(source.subreddit);
      summary.postsProcessed += posts.length;

      for (const post of posts) {
        const comments = await fetchPostComments(post.id, commentsPerPost);
        summary.commentsProcessed += comments.length;

        await persistThread(post, comments, sourceRecord.id, sourceRecord.sourceTier);

        summary.casesUpserted += 1;
        summary.alertsCreated += 1;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown ingestion error";
      summary.errors.push(`${source.subreddit}: ${message}`);
    }
  }

  return summary;
}
