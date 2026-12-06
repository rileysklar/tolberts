import type { APIRoute } from "astro";
import {
  buildCalendarMarkdown,
  markdownResponse,
  toAgentEvents,
} from "@/lib/aeo";
import { processAndSortEvents } from "@/lib/events";
import { getEvents } from "@/lib/wordpress/fetchEvents";

export const prerender = false;

export const GET: APIRoute = async () => {
  let events = [];

  try {
    events = toAgentEvents(processAndSortEvents(await getEvents()));
  } catch (error) {
    console.error("[calendar.md] Unable to load events:", error);
  }

  return markdownResponse(
    buildCalendarMarkdown(events),
    "public, max-age=300, stale-while-revalidate=86400",
  );
};
