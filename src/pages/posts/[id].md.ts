import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { buildPostMarkdown, markdownResponse, toAgentPosts } from "@/lib/aeo";

export const getStaticPaths = (async () => {
  const posts = await getCollection("posts");
  return posts.map((entry) => ({
    params: { id: entry.id },
    props: { entry },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const [post] = toAgentPosts([props.entry]);
  if (!post) {
    return new Response("Not found", { status: 404 });
  }
  return markdownResponse(buildPostMarkdown(post));
};
