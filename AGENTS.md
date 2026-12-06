# AGENTS.md

Instructions for AI coding agents working in this repository.

## Project

Astro 5 site for Tolbert's Restaurant & Chili Parlor in Grapevine, Texas.
Static pages plus Netlify SSR functions for the CMS-backed homepage and events
calendar. React 18 for interactive components, Tailwind CSS for styling,
WordPress/WPGraphQL as the headless CMS.

## Commands

| Command           | Purpose                               |
| ----------------- | ------------------------------------- |
| `npm install`     | Install dependencies                  |
| `npm run dev`     | Dev server at `http://localhost:4321` |
| `npm run build`   | Production build into `dist/`         |
| `npm run preview` | Preview the build locally             |

There is no test suite. Verify changes with `npm run build` and, for routing or
Markdown changes, inspect the generated `dist/` output (or run `npm run preview`).

## Key files

| Path                              | Purpose                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `src/lib/business.ts`             | **Single source of truth** for hours, address, phone, menus, FAQs, and policies |
| `src/lib/aeo.ts`                  | Generates all agent-facing Markdown/TXT documents                               |
| `src/lib/seo/config.ts`           | SEO defaults, canonical URLs, Markdown alternate mapping                        |
| `src/lib/seo/schemas.ts`          | JSON-LD (`Restaurant`, `MusicVenue`, `Event`)                                   |
| `src/layouts/Layout.astro`        | Shared `<head>`, JSON-LD, `llms`/Markdown alternate links                       |
| `src/pages/`                      | HTML routes and `*.md` / `*.txt` agent endpoints                                |
| `src/content/posts/`              | Markdown blog posts                                                             |
| `public/robots.txt`               | Explicit AI crawler allow rules; only `/api/` is disallowed                     |
| `public/_headers`                 | Netlify headers advertising the agent documents                                 |
| `public/tolberts-menu.pdf`        | Bundled dinner-menu fallback PDF                                                |
| `public/tolberts-brunch-menu.pdf` | Bundled brunch-menu fallback PDF                                                |

## Agent-facing routes (AEO)

These files are part of the product. Keep them working when changing routes.

| Route             | Rendering | Source                        |
| ----------------- | --------- | ----------------------------- |
| `/llms.txt`       | Static    | `src/pages/llms.txt.ts`       |
| `/llms-full.txt`  | SSR       | `src/pages/llms-full.txt.ts`  |
| `/skill.md`       | Static    | `src/pages/skill.md.ts`       |
| `/index.md`       | SSR       | `src/pages/index.md.ts`       |
| `/about.md`       | Static    | `src/pages/about.md.ts`       |
| `/menu.md`        | Static    | `src/pages/menu.md.ts`        |
| `/brunch-menu.md` | Static    | `src/pages/brunch-menu.md.ts` |
| `/calendar.md`    | SSR       | `src/pages/calendar.md.ts`    |
| `/posts.md`       | Static    | `src/pages/posts.md.ts`       |
| `/posts/<id>.md`  | Static    | `src/pages/posts/[id].md.ts`  |

`/index.md`, `/calendar.md`, and `/llms-full.txt` use `export const prerender = false`
so they can include current CMS events. The other endpoints are prerendered.
`/llms-full.txt` caps event bullets at 30 and links to `/calendar.md` for the
full schedule.

Every HTML page advertises its Markdown alternate through
`<link rel="alternate" type="text/markdown">`; the mapping lives in
`getMarkdownAlternate()` in `src/lib/seo/config.ts`. If you add a page with a
Markdown endpoint, add it there too.

SSR Markdown/TXT endpoints set `X-Estimated-Tokens`, `Cache-Control`,
`Netlify-CDN-Cache-Control`, and `X-Content-Type-Options` in `src/lib/aeo.ts`.
Static `.md` files are served directly by Netlify; `public/_headers` supplies
their CORS/cache headers, and their token counts are listed in `/llms.txt`.
Keep those behaviors when adding endpoints.

## Content rules

- **Update business facts in `src/lib/business.ts` only.** Hours, address, phone,
  menus, FAQs, parking, dietary notes, and policies flow from there into the HTML
  site, JSON-LD, `llms.txt`, `llms-full.txt`, `skill.md`, and the Markdown pages.
- If the dinner or brunch menu changes, update `dinnerMenuSections` or
  `brunchMenuSections` in `src/lib/business.ts` **and** refresh the bundled PDFs
  in `public/`. The live `/menu` and `/brunch-menu` routes redirect to
  CMS-hosted PDFs and fall back to the bundled files.
- If hours change, update `weekHours`. It generates both the schema.org
  `openingHours` strings and the human-readable hours.
- Blog posts live in `src/content/posts/*.md` and are picked up automatically by
  `/posts.md` and `/posts/<id>.md`.
- Do not invent facts (menu items, prices, event details, policies) in
  agent-facing documents. If something is unknown, link to the phone number.

## Conventions

- Astro + TypeScript. Use the `@/` alias for `src/` imports.
- Pages use trailing-slash canonical URLs (e.g. `/about/`); file-style endpoints
  do not (`/about.md`, `/llms.txt`).
- `menu.astro` and `brunch-menu.astro` redirect at request time, so they are
  `noindex` and excluded from the sitemap in `astro.config.mjs`.
- Secrets come from `astro:env` (`WORDPRESS_*`); never inline them into the
  client bundle. Only `PUBLIC_*` variables belong in client code.
- Event fetching is intentionally best-effort (`src/lib/wordpress/fetchEvents.ts`)
  and falls back to cached/empty data. Agent endpoints must keep working when the
  CMS is down.
- Keep JSON-LD valid schema.org. `baseSchema` is included on every page; avoid
  adding large payloads there. Page-specific schema goes in the page's
  `metaTags.schemaData`.
- Do not commit or edit `dist/`, `.astro/`, `.netlify/`, or `node_modules/`.

## Security and deploy checklist

Run these before pushing to `main`:

1. `npm run build`.
2. Inspect `dist/_headers`: CORS must be scoped to the agent documents and
   `/posts/*`, never `/*`, and `/api/` must not be cross-origin readable.
   Netlify requires one path per header block; repeat the headers instead of
   grouping several path lines above one set of headers.
3. Confirm `public/robots.txt` still allows agent crawlers and disallows only
   `/api/`.
4. Smoke-test `/llms.txt`, `/llms-full.txt`, `/skill.md`, `/about.md`,
   `/menu.md`, `/brunch-menu.md`, `/calendar.md`, `/posts.md`, and
   `/posts/<id>.md`.
5. Check a dynamic Markdown endpoint for `X-Estimated-Tokens` and cache headers.
6. Keep token budgets: `llms.txt` < 5K, `llms-full.txt` < 20K, and `menu.md`
   < 5K (the `X-Estimated-Tokens` header is the quick check).
7. Confirm generated docs contain only public business facts — no `.env`
   values, credentials, private notes, or CMS tokens.
8. Spot-check menu prices against the current PDF. `src/lib/business.ts` feeds
   the Markdown menu, while `/menu` and `/brunch-menu` redirect to the CMS PDF;
   update both when the menu changes.

## Deploy

Netlify builds with `npm run build` and the `@astrojs/netlify` adapter. Set
`WORDPRESS_*`, `MENU_PDF_URL`, `BRUNCH_MENU_PDF_URL`, and
`PUBLIC_HERO_VIDEO_URL` in Netlify when needed; see `README.md`.
