import { env } from "../../config/env.js";

const REDDIT_BASE_URL = "https://www.reddit.com";

type RedditListing<T> = {
  data: {
    children: Array<{
      data: T;
      kind: string;
    }>;
  };
};

export type RedditPost = {
  created_utc: number;
  id: string;
  name: string;
  num_comments: number;
  permalink: string;
  score: number;
  selftext: string;
  subreddit: string;
  title: string;
  url: string;
};

export type RedditComment = {
  body: string;
  created_utc: number;
  id: string;
  name: string;
  parent_id: string;
  permalink: string;
  replies?: "" | RedditListing<RedditComment>;
  score: number;
  subreddit: string;
};

async function fetchRedditJson<T>(path: string): Promise<T> {
  const response = await fetch(`${REDDIT_BASE_URL}${path}`, {
    headers: {
      "User-Agent": env.REDDIT_USER_AGENT
    }
  });

  if (!response.ok) {
    throw new Error(`Reddit returned ${response.status} for ${path}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchSubredditPosts(
  subreddit: string,
  limit: number
): Promise<RedditPost[]> {
  const listing = await fetchRedditJson<RedditListing<RedditPost>>(
    `/r/${subreddit}/new.json?limit=${limit}&raw_json=1`
  );

  return listing.data.children
    .filter((entry) => entry.kind === "t3")
    .map((entry) => entry.data);
}

function flattenComments(
  entries: Array<{ data: RedditComment; kind: string }>,
  accumulator: RedditComment[]
) {
  for (const entry of entries) {
    if (entry.kind !== "t1") {
      continue;
    }

    accumulator.push(entry.data);

    if (entry.data.replies && typeof entry.data.replies !== "string") {
      flattenComments(entry.data.replies.data.children, accumulator);
    }
  }
}

export async function fetchPostComments(
  postId: string,
  limit: number
): Promise<RedditComment[]> {
  const thread = await fetchRedditJson<[unknown, RedditListing<RedditComment>]>(
    `/comments/${postId}.json?limit=${limit}&depth=3&raw_json=1`
  );

  const comments: RedditComment[] = [];
  flattenComments(thread[1]?.data.children ?? [], comments);
  return comments;
}
