import type { APIRoute } from "astro";
import { buildBrunchMenuMarkdown, markdownResponse } from "@/lib/aeo";

export const GET: APIRoute = () => markdownResponse(buildBrunchMenuMarkdown());
