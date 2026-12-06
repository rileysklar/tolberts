import type { APIRoute } from "astro";
import { buildSkillMarkdown, markdownResponse } from "@/lib/aeo";

export const GET: APIRoute = () => markdownResponse(buildSkillMarkdown());
