import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { buildLlmsTxt, textResponse, toAgentPosts } from "@/lib/aeo";

export const GET: APIRoute = async () => {
  const posts = toAgentPosts(await getCollection("posts"));
  return textResponse(buildLlmsTxt(posts));
};
