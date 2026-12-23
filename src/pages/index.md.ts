// The home page as Markdown, for AI agents that ask for it with
// `Accept: text/markdown` (vercel.json rewrites / to this file for them).
// Same text as /llms.txt, so it never drifts from the pages.
import type { APIRoute } from "astro";
import { GET as llms } from "./llms.txt.ts";

export const GET: APIRoute = (ctx) => llms(ctx);
