import type { APIRoute } from "astro";
import { buildMenuMarkdown, markdownResponse } from "@/lib/aeo";

export const GET: APIRoute = () => markdownResponse(buildMenuMarkdown());
