import type { APIRoute } from "astro";
import { buildAboutMarkdown, markdownResponse } from "@/lib/aeo";

export const GET: APIRoute = () => markdownResponse(buildAboutMarkdown());
