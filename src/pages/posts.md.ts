import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { buildNewsMarkdown, markdownResponse, toAgentPosts } from "@/lib/aeo";

export const GET: APIRoute = async () => {
  const posts = toAgentPosts(await getCollection("posts"));
  return markdownResponse(buildNewsMarkdown(posts));
};
