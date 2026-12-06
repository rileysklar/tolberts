import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import {
  buildLlmsFullTxt,
  textResponse,
  toAgentEvents,
  toAgentPosts,
} from "@/lib/aeo";
import { processAndSortEvents } from "@/lib/events";
import { getEvents } from "@/lib/wordpress/fetchEvents";

export const prerender = false;

export const GET: APIRoute = async () => {
  let events = [];
  let posts = [];

  try {
    events = toAgentEvents(processAndSortEvents(await getEvents()));
  } catch (error) {
    console.error("[llms-full.txt] Unable to load events:", error);
  }

  try {
    posts = toAgentPosts(await getCollection("posts"));
  } catch (error) {
    console.error("[llms-full.txt] Unable to load posts:", error);
  }

  return textResponse(
    buildLlmsFullTxt(events, posts),
    "public, max-age=300, stale-while-revalidate=86400",
  );
};
