# Tolbert's Restaurant & Chili Parlor

Astro-powered website for Tolbert's Restaurant in historic downtown Grapevine, TX.

## Stack

- Astro 5.x (SSG + SSR)
- React 18 (interactive components)
- Tailwind CSS
- Netlify

## Pages

| Route          | Description                  |
| -------------- | ---------------------------- |
| `/`            | Homepage                     |
| `/about`       | Restaurant history & info    |
| `/calendar`    | Live music & events calendar |
| `/menu`        | Dinner menu                  |
| `/brunch-menu` | Brunch menu                  |
| `/posts`       | Blog / news                  |

## Agent discovery (AEO)

The site is optimized for AI agents as well as human visitors (see
[AGENTS.md](AGENTS.md) for maintenance rules):

| Resource          | Purpose                                                      |
| ----------------- | ------------------------------------------------------------ |
| `/llms.txt`       | Curated index of the site with descriptions and token counts |
| `/llms-full.txt`  | Complete restaurant text, menus, events, and policies        |
| `/skill.md`       | Capability signaling: what an agent can answer or do         |
| `/robots.txt`     | Explicitly allows known AI crawlers; only `/api/` is blocked |
| `/about.md` etc.  | Clean Markdown alternates for every public page              |
| `/index.md`       | Homepage facts as Markdown                                   |
| `/menu.md`        | Full dinner menu with prices                                 |
| `/brunch-menu.md` | Full brunch menu with prices                                 |
| `/calendar.md`    | Current live-music schedule as Markdown                      |
| `/posts.md`       | News index; each post also has `/posts/<id>.md`              |

Business facts (hours, address, phone, menus, FAQs) live in
`src/lib/business.ts` and feed both the HTML site, JSON-LD, and all Markdown
documents through `src/lib/aeo.ts`. The HTML pages advertise their Markdown
version with `<link rel="alternate" type="text/markdown">`; `public/_headers`
adds the `llms.txt` link to every response.

### AEO maintenance and security

- `public/_headers` advertises `/llms.txt` on every response and applies CORS
  only to the agent documents listed there. Never add
  `Access-Control-Allow-Origin: *` under `/*`; `/api/` must stay same-origin.
- Agent Markdown/TXT responses served by Astro functions set
  `X-Estimated-Tokens`, `Cache-Control`, `Netlify-CDN-Cache-Control`, and
  `X-Content-Type-Options` in `src/lib/aeo.ts`. Static `.md` files are served
  directly by Netlify and get their CORS/cache headers from `public/_headers`;
  their token counts are listed in `/llms.txt`.
- `/llms-full.txt` is SSR and includes current CMS events. It caps event bullets
  at 30 and links to `/calendar.md` for the full schedule.
- Menus in `src/lib/business.ts` are transcribed from the bundled PDF. Update
  both together whenever the menu changes; do not let `/menu.md` drift from the
  PDF.
- Keep `llms.txt` under ~5K tokens, `llms-full.txt` under ~20K tokens, and
  `menu.md` under ~5K tokens. Check the `X-Estimated-Tokens` response header.

## Development

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Installs dependencies                        |
| `npm run dev`     | Starts local dev server at `localhost:4321`  |
| `npm run build`   | Build your production site to `./dist/`      |
| `npm run preview` | Preview your build locally, before deploying |

## Configuration

Feature flags live in `src/lib/config.ts`:

- `showAnnouncement` — toggle site-wide announcement banner/card
- `isUnderMaintenance` — show maintenance page instead of homepage

### Environment variables

Set these in Netlify (Site configuration → Environment variables). Server-side
secrets are loaded at runtime through `astro:env` and are never inlined into the
build output. `PUBLIC_*` variables are inlined into the client bundle at build
time.

| Variable                       | Required | Purpose                                                                 |
| :----------------------------- | :------- | :---------------------------------------------------------------------- |
| `WORDPRESS_API_URL`            | Yes      | WPGraphQL endpoint, e.g. `https://cms.example.com/graphql`              |
| `WORDPRESS_URL`                | Yes      | WordPress site root used by the contact form endpoint                   |
| `WORDPRESS_USER`               | Yes      | WordPress user for the contact form's Basic auth                        |
| `WORDPRESS_PASSWORD`           | Yes      | WordPress application password for the contact form                     |
| `WORDPRESS_AUTH_REFRESH_TOKEN` | No       | Bearer token for private GraphQL queries                                |
| `PUBLIC_HERO_VIDEO_URL`        | No       | Override for the homepage hero video (defaults to the current CMS copy) |
| `MENU_PDF_URL`                 | No       | CMS-hosted dinner menu PDF (falls back to the bundled PDF)              |
| `BRUNCH_MENU_PDF_URL`          | No       | CMS-hosted brunch menu PDF (falls back to the bundled PDF)              |

## Backend resilience

The CMS runs separately from this site, so every integration is best-effort:

- **Events** (`src/lib/wordpress/api.ts`): 3.5s timeout, one retry for transient
  failures, a 60s in-memory cache, a 6h maximum stale age, a 30s cooldown after
  failures, and a shared in-flight request. Past events are filtered out, so the
  homepage omits the event hero and `/calendar` shows its "check back soon"
  message instead of erroring.
- **Agent Markdown**: `/index.md`, `/calendar.md`, and `/llms-full.txt` use the
  same best-effort event fetch. If the CMS is down they still return valid
  documents with the last cached events or a "check the calendar" note.
- **Event cards**: malformed or missing CMS images fall back to a bundled local
  image layered behind the remote one.
- **Menus**: `/menu` and `/brunch-menu` probe the CMS PDF with a 2.5s timeout
  and redirect to locally bundled PDFs when it is unreachable. Refresh
  `public/tolberts-menu.pdf` whenever the menu changes.
- **Contact form**: server requests time out after 8s and return a friendly
  `503`; the React forms also time out after 15s and always show email/phone
  alternatives.
- **Hero video**: the local poster/fallback image is always rendered beneath the
  video, so a missing CMS never leaves an empty hero.
- **500 page**: `src/pages/500.astro` keeps the shell, navigation and a route
  home available for unexpected server errors.

When the CMS moves, set the `WORDPRESS_*`, `MENU_PDF_URL`,
`BRUNCH_MENU_PDF_URL` and `PUBLIC_HERO_VIDEO_URL` variables in Netlify; no code
changes are required. Legacy `/wp-content/...` menu redirects in
`public/_redirects` already point at the bundled PDFs.

## Project Structure

```text
src/
  components/     # Astro + React components
  content/posts/  # Markdown blog posts
  layouts/        # Page layouts
  lib/            # Utilities, API clients, config
  pages/          # Route files
```
