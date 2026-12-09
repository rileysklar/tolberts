import {
  business,
  dinnerMenuSections,
  faqs,
  formatHoursRange,
  brunchMenuSections,
  weekHours,
  type MenuSection,
} from "@/lib/business";
import { getAbsolutePathUrl } from "@/lib/seo/config";

// Agent-facing Markdown/TXT documents (AEO). These are generated from the same
// business facts as the HTML site so they never drift.

export interface AgentEvent {
  title: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  description?: string | null;
  secondary?: string | null;
}

export interface AgentPost {
  id: string;
  title: string;
  description: string;
  pubDate: Date | string;
  author?: string;
  tags?: string[];
  body?: string;
}

export function estimateTokens(text: string): number {
  // Rough, provider-agnostic estimate: ~4 characters per token.
  return Math.ceil(text.length / 4);
}

export function markdownResponse(
  text: string,
  cacheControl = "public, max-age=3600",
): Response {
  return new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Language": "en",
      "X-Estimated-Tokens": String(estimateTokens(text)),
      "Cache-Control": cacheControl,
      "Netlify-CDN-Cache-Control": cacheControl,
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Expose-Headers": "X-Estimated-Tokens",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function textResponse(
  text: string,
  cacheControl = "public, max-age=3600",
): Response {
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Language": "en",
      "X-Estimated-Tokens": String(estimateTokens(text)),
      "Cache-Control": cacheControl,
      "Netlify-CDN-Cache-Control": cacheControl,
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Expose-Headers": "X-Estimated-Tokens",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function oneLine(value: string): string {
  return stripHtml(value).replace(/\n/g, " ").trim();
}

function shiftHeadings(markdown: string, levels: number): string {
  return markdown.replace(/^(#{1,6}) /gm, (_, hashes: string) => {
    const depth = Math.min(hashes.length + levels, 6);
    return `${"#".repeat(depth)} `;
  });
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

function formatDate(value: Date | string): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? String(value)
      : value.toISOString().slice(0, 10);
  }

  // Preserve date-only strings exactly; don't let a timezone shift them a day.
  const dateOnly = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (dateOnly) return dateOnly[1];

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toISOString().slice(0, 10);
}

// Accept the processed event shape from `src/lib/events.ts` without coupling
// this module to the CMS types.
export function toAgentEvents(events: unknown): AgentEvent[] {
  if (!Array.isArray(events)) return [];

  return events.flatMap((event) => {
    const post = (
      event as { node?: { postTypeEvent?: Record<string, unknown> } }
    )?.node?.postTypeEvent;

    if (
      !post ||
      typeof post.primaryHeader !== "string" ||
      typeof post.date !== "string"
    ) {
      return [];
    }

    const rawDescription =
      typeof post.description === "string" ? stripHtml(post.description) : "";
    const description =
      rawDescription &&
      !/^(?:😱\s*)?no description available\.?$/i.test(rawDescription)
        ? rawDescription
        : null;

    return [
      {
        title: post.primaryHeader,
        date: post.date,
        startTime: typeof post.startTime === "string" ? post.startTime : null,
        endTime: typeof post.endTime === "string" ? post.endTime : null,
        description,
        secondary:
          typeof post.secondaryHeader === "string"
            ? post.secondaryHeader
            : null,
      },
    ];
  });
}

export function toAgentPosts(posts: unknown): AgentPost[] {
  if (!Array.isArray(posts)) return [];

  return posts
    .map((entry) => {
      const data = (entry as { data?: Record<string, unknown> })?.data;
      const id = (entry as { id?: string })?.id;
      if (!data || !id || typeof data.title !== "string") return null;

      return {
        id,
        title: data.title,
        description:
          typeof data.description === "string" ? data.description : "",
        pubDate: data.pubDate as Date | string,
        author: typeof data.author === "string" ? data.author : undefined,
        tags: Array.isArray(data.tags)
          ? data.tags.filter((tag): tag is string => typeof tag === "string")
          : [],
        body:
          typeof (entry as { body?: unknown }).body === "string"
            ? (entry as { body: string }).body
            : undefined,
      };
    })
    .filter((post): post is NonNullable<typeof post> => post !== null)
    .sort(
      (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime(),
    );
}

function formatAtAGlance(): string {
  const address = `${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}`;

  return `| Field | Value |
| --- | --- |
| Name | ${business.name} |
| What it is | Family-owned Texas chili parlor, restaurant, and live-music venue |
| Address | ${address} |
| Phone | ${business.phoneDisplay} |
| Email | ${business.email} |
| Website | ${business.url} |
| Hours | Open daily from 11:00 AM; see hours below |
| Price range | ${business.priceRange} |
| Cuisine | ${business.cuisine} |
| Service options | ${business.serviceOptions.join(", ")} |
| Reservations | Walk-ins welcome; call ${business.phoneDisplay} |
| Parking | ${business.parking} |
| Dietary options | ${business.dietary} |`;
}

function formatHours(): string {
  const rows = weekHours
    .map(
      (hours) =>
        `| ${hours.day} | ${formatHoursRange(hours.opens, hours.closes)} |`,
    )
    .join("\n");

  return `| Day | Hours |
| --- | --- |
${rows}

${business.hoursNote} ${business.happyHourNote}`;
}

function formatVisit(): string {
  return `- **Address:** ${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}
- **Phone:** ${business.phoneDisplay} (${business.phoneHref})
- **Email:** ${business.email}
- **Parking:** ${business.parking}
- **Reservations:** ${business.reservations}
- **Large groups:** ${business.groupPolicy}
- **Private events and chili to go:** ${business.privateEvents}
- **Online ordering:** ${business.orderUrl}`;
}

function renderMenuSections(sections: MenuSection[], level = 3): string {
  const heading = "#".repeat(level);
  return sections
    .map((section) => {
      const lines = [`${heading} ${section.name}`];
      if (section.note) lines.push("", section.note);
      if (section.items.length > 0) {
        lines.push("");
        for (const item of section.items) {
          let line = `- **${item.name}**`;
          if (item.description) line += ` — ${item.description}`;
          if (item.price) line += ` — ${item.price}`;
          lines.push(line);
        }
      }
      return lines.join("\n");
    })
    .join("\n\n");
}

function formatFaq(): string {
  return faqs.map((faq) => `### ${faq.question}\n\n${faq.answer}`).join("\n\n");
}

function formatHistory(): string {
  return `### Frank X. Tolbert and the Terlingua legacy

Frank X. Tolbert (1912–1984) was a Texas journalist, historian, and chili evangelist. He wrote the 1967 book *A Bowl of Red*, co-founded the Terlingua Championship Chili Cook-Off in 1967, and became known as "The Grandfather of Chili." He wrote for the *Dallas Morning News* for 37 years and published eight books.

### From Dallas to Grapevine

Frank X. Tolbert opened the first Tolbert's Restaurant in Dallas in 1976 with his son, Frank X. Tolbert II. After Frank's death in 1984, the family continued the restaurant. His daughter Kathleen Tolbert Ryan and her husband Paul Ryan took over running the Terlingua Cook-Off in the 1990s and still run it today. They chose historic Main Street in Grapevine for the restaurant's current home in 2006, in a building dating to 1911.

### The restaurant today

Tolbert's Restaurant & Chili Parlor serves classic southwestern cuisine built around the signature "Bowl of Red," using the recipe developed by Frank X. Tolbert and his son. The restaurant also serves flame-grilled burgers, steaks, Tex-Mex dishes, salads, and desserts, hosts live music regularly, and offers pickup, delivery, and chili to go for events.`;
}

function formatEvents(
  events: AgentEvent[],
  limit = Number.POSITIVE_INFINITY,
): string {
  if (events.length === 0) {
    return `No upcoming events are currently listed on the website calendar. Live music is scheduled regularly, so check the [calendar](${getAbsolutePathUrl("/calendar/")}) or call ${business.phoneDisplay} to confirm.`;
  }

  const shown = events.slice(0, limit);
  const lines = shown.map((event) => {
    const time = [event.startTime, event.endTime].filter(Boolean).join("–");
    const details = [event.secondary, time].filter(Boolean).join(" · ");
    const description = event.description
      ? ` — ${oneLine(event.description)}`
      : "";
    return `- **${event.date}** — **${event.title}**${details ? ` (${details})` : ""}${description}`;
  });

  const more =
    events.length > shown.length
      ? `\n\nThere are ${events.length - shown.length} more upcoming events on the [calendar](${getAbsolutePathUrl("/calendar/")}).`
      : "";

  return `${lines.join("\n")}${more}

Schedule and show times may change; call ${business.phoneDisplay} to confirm.`;
}

function formatNews(posts: AgentPost[], includeBodies = false): string {
  if (posts.length === 0) {
    return "No news articles are currently published.";
  }

  const list = posts
    .map(
      (post) =>
        `- **${formatDate(post.pubDate)} — [${post.title}](${getAbsolutePathUrl(`/posts/${post.id}/`)})** — ${post.description} [Markdown](${getAbsolutePathUrl(`/posts/${post.id}.md`)})`,
    )
    .join("\n");

  if (!includeBodies) return list;

  const articles = posts
    .filter((post) => post.body)
    .map(
      (post) =>
        `### ${post.title}\n\n${post.description}\n\n${shiftHeadings(post.body?.trim() ?? "", 2)}`,
    )
    .join("\n\n");

  return `${list}\n\n${articles}`;
}

function footerMarkdown(pathname: string): string {
  return `**Canonical page:** ${getAbsolutePathUrl(pathname)}
**Markdown index:** ${getAbsolutePathUrl("/llms.txt")} · **Full text:** ${getAbsolutePathUrl("/llms-full.txt")} · **Agent capabilities:** ${getAbsolutePathUrl("/skill.md")}`;
}

export function buildHomeMarkdown(events: AgentEvent[] = []): string {
  return `# ${business.name}

Family-owned restaurant and live-music venue in historic downtown Grapevine, Texas. Serving Frank X. Tolbert's original Texas "Bowl of Red," flame-grilled burgers, steaks, and Tex-Mex since the first Tolbert's opened in Dallas in 1976; in Grapevine since 2006.

**What you can do here:** dine in, order pickup or delivery, check the dinner and weekend brunch menus, see upcoming live music, plan a group meal, or call ${business.phoneDisplay} with questions.

## Key facts

${formatAtAGlance()}

## Hours

${formatHours()}

## Menus

- [Dinner menu](${getAbsolutePathUrl("/menu.md")}) — full menu with prices
- [Brunch menu](${getAbsolutePathUrl("/brunch-menu.md")}) — Saturdays and Sundays, 11:00 AM–3:00 PM
- [Dinner menu PDF](${getAbsolutePathUrl("/tolberts-menu.pdf")})
- [Brunch menu PDF](${getAbsolutePathUrl("/tolberts-brunch-menu.pdf")})

## Upcoming live music

${formatEvents(events, 5)}

## More

- [About and history](${getAbsolutePathUrl("/about.md")}) — Frank X. Tolbert, Terlingua, and the restaurant's story
- [Events calendar](${getAbsolutePathUrl("/calendar.md")})
- [News and stories](${getAbsolutePathUrl("/posts.md")})
- [Order food online](${business.orderUrl})

${footerMarkdown("/")}`;
}

export function buildAboutMarkdown(): string {
  return `# About ${business.name}

${business.name} is a family-owned Texas chili parlor and restaurant at ${business.address.street} in historic downtown Grapevine, Texas. It serves Frank X. Tolbert's original Texas chili, burgers, steaks, and Tex-Mex, and hosts live music regularly.

## History

${formatHistory()}

## Visit

${formatVisit()}

## Hours

${formatHours()}

## Frequently asked questions

${formatFaq()}

${footerMarkdown("/about/")}`;
}

export function buildMenuMarkdown(): string {
  return `# Tolbert's Dinner Menu

Full dinner menu for ${business.name} in Grapevine, Texas, with current prices. Open daily from 11:00 AM.

**Source:** Dinner menu PDF dated September 2026: ${getAbsolutePathUrl("/tolberts-menu.pdf")}

Prices and availability can change. Call ${business.phoneDisplay} to confirm before ordering, especially for allergies or dietary needs.

${renderMenuSections(dinnerMenuSections, 2)}

## Good to know

- ${business.groupPolicy}
- ${business.dietary}
- ${business.privateEvents}
- Pickup and delivery: ${business.orderUrl}

${footerMarkdown("/menu/")}`;
}

export function buildBrunchMenuMarkdown(): string {
  return `# Tolbert's Brunch Menu

Weekend brunch at ${business.name} in Grapevine, Texas. Served Saturdays and Sundays from 11:00 AM to 3:00 PM.

**Source:** Brunch menu PDF: ${getAbsolutePathUrl("/tolberts-brunch-menu.pdf")}

Prices and availability can change. Call ${business.phoneDisplay} to confirm.

${renderMenuSections(brunchMenuSections, 2)}

## Good to know

- ${business.groupPolicy}
- ${business.dietary}
- Walk-ins are welcome; call ${business.phoneDisplay} for large groups.

${footerMarkdown("/brunch-menu/")}`;
}

export function buildCalendarMarkdown(events: AgentEvent[] = []): string {
  return `# Live Music and Events at ${business.name}

Upcoming live music and events at ${business.name}, ${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}.

${formatEvents(events)}

## Plan your visit

${formatHours()}

- ${business.reservations}
- ${business.parking}

${footerMarkdown("/calendar/")}`;
}

export function buildNewsMarkdown(posts: AgentPost[] = []): string {
  return `# News and Stories from ${business.name}

Articles about ${business.shortName}, Texas chili history, and events in Grapevine, Texas.

${formatNews(posts)}

${footerMarkdown("/posts/")}`;
}

export function buildPostMarkdown(post: AgentPost): string {
  const tags = post.tags?.length
    ? `\n  - ${post.tags.map(yamlString).join("\n  - ")}`
    : "";

  return `---
title: ${yamlString(post.title)}
description: ${yamlString(post.description)}
date: ${yamlString(formatDate(post.pubDate))}
author: ${yamlString(post.author || business.name)}
canonical: ${yamlString(getAbsolutePathUrl(`/posts/${post.id}/`))}${tags ? `\ntags:${tags}` : ""}
---

# ${post.title}

${post.description}

${post.body?.trim() ?? ""}

---

${footerMarkdown(`/posts/${post.id}/`)}`;
}

export function buildLlmsTxt(posts: AgentPost[] = []): string {
  const home = buildHomeMarkdown();
  const about = buildAboutMarkdown();
  const menu = buildMenuMarkdown();
  const brunch = buildBrunchMenuMarkdown();
  const news = buildNewsMarkdown(posts);
  const fullText = buildLlmsFullTxt([], posts);
  const tokens = (text: string) =>
    `~${estimateTokens(text).toLocaleString("en-US")} tokens`;

  return `# ${business.name}

> Family-owned Texas chili parlor in historic downtown Grapevine, Texas, serving Frank X. Tolbert's original "Bowl of Red," burgers, steaks, Tex-Mex, and live music since 1976. Open daily from 11:00 AM. Dine-in, pickup, delivery, and phone reservations.

## Start here

- [Agent capabilities](${getAbsolutePathUrl("/skill.md")}): what an agent can answer or do for this restaurant, with inputs and constraints (~${estimateTokens(buildSkillMarkdown()).toLocaleString("en-US")} tokens)
- [Full site text](${getAbsolutePathUrl("/llms-full.txt")}): every essential page, the current menus, news, and upcoming events in one Markdown file (${tokens(fullText)} plus current events)
- [Home and quick facts](${getAbsolutePathUrl("/index.md")}): address, hours, service options, and links (${tokens(home)})

## Key facts

- **Address:** ${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}
- **Phone:** ${business.phoneDisplay}
- **Email:** ${business.email}
- **Hours:** Open daily at 11:00 AM. Mon 11–9, Tue 11–10, Wed–Thu 11–11, Fri–Sat 11–midnight, Sun 11–9. Closing times may vary; call to confirm.
- **Cuisine:** ${business.cuisine}
- **Price range:** ${business.priceRange}
- **Reservations:** Walk-ins welcome; call ${business.phoneDisplay} for reservations and groups of 8 or more.
- **Online ordering:** ${business.orderUrl}

## Menus

- [Dinner menu](${getAbsolutePathUrl("/menu.md")}): full dinner menu with prices (${tokens(menu)})
- [Brunch menu](${getAbsolutePathUrl("/brunch-menu.md")}): Saturdays and Sundays, 11:00 AM–3:00 PM (${tokens(brunch)})
- [Dinner menu PDF](${getAbsolutePathUrl("/tolberts-menu.pdf")}): printable source (PDF)
- [Brunch menu PDF](${getAbsolutePathUrl("/tolberts-brunch-menu.pdf")}): printable source (PDF)

## Visit and plan

- [About and history](${getAbsolutePathUrl("/about.md")}): Frank X. Tolbert, Terlingua chili history, parking, reservations, and FAQs (${tokens(about)})
- [Events calendar](${getAbsolutePathUrl("/calendar.md")}): upcoming live music with dates and times
- [News and stories](${getAbsolutePathUrl("/posts.md")}): articles about the restaurant, Texas chili, and local events (${tokens(news)})

## Policies agents should know

- Menus and prices change. Treat prices in these files as current at generation time and call ${business.phoneDisplay} to confirm.
- ${business.groupPolicy}
- ${business.dietary}
- ${business.parking}
- The site has no public API. \`/api/\` is not intended for automated access; use the Markdown files above instead.

## Machine-readable endpoints

- [llms.txt](${getAbsolutePathUrl("/llms.txt")}): this index
- [llms-full.txt](${getAbsolutePathUrl("/llms-full.txt")}): complete Markdown dump
- [skill.md](${getAbsolutePathUrl("/skill.md")}): capability signaling
- [Markdown alternates](${getAbsolutePathUrl("/index.md")}): append \`.md\` to \`/about/\`, \`/calendar/\`, \`/menu/\`, \`/brunch-menu/\`, \`/posts/\`, and each blog post URL
- [Sitemap](${getAbsolutePathUrl("/sitemap-index.xml")})
- [robots.txt](${getAbsolutePathUrl("/robots.txt")})
`;
}

export function buildLlmsFullTxt(
  events: AgentEvent[] = [],
  posts: AgentPost[] = [],
): string {
  return `# ${business.name} — complete site text

> ${business.description}

This single file contains the restaurant's essential public information: hours, location, menus, policies, history, upcoming events, and news. It is generated from the live site content. For a navigable index, see ${getAbsolutePathUrl("/llms.txt")}. For capability signaling, see ${getAbsolutePathUrl("/skill.md")}.

## At a glance

${formatAtAGlance()}

## Hours

${formatHours()}

## Location, contact, and policies

${formatVisit()}

## Dinner menu

${renderMenuSections(dinnerMenuSections)}

## Brunch menu

Served Saturdays and Sundays, 11:00 AM–3:00 PM.

${renderMenuSections(brunchMenuSections)}

## History

${formatHistory()}

## Upcoming live music and events

${formatEvents(events, 30)}

## Frequently asked questions

${formatFaq()}

## News and stories

${formatNews(posts, true)}

## Ordering and contact

- **Online ordering (pickup and delivery):** ${business.orderUrl}
- **Phone:** ${business.phoneDisplay}
- **Email:** ${business.email}
- **Address:** ${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}
- **Facebook:** ${business.socials.facebook}
- **Instagram:** ${business.socials.instagram}

${footerMarkdown("/")}`;
}

export function buildSkillMarkdown(): string {
  return `---
name: tolberts-restaurant
description: Answer questions and complete tasks for Tolbert's Restaurant & Chili Parlor in Grapevine, Texas — hours, menus and prices, live music, reservations, parking, ordering, history, and dietary options.
---

# Tolbert's Restaurant & Chili Parlor

## What I can help with

- Answer whether Tolbert's is open, its hours, address, phone, and parking.
- Provide the dinner and weekend brunch menus with current prices.
- Describe signature dishes, especially the Original Texas "Bowl of Red" and the Terlingua Burger.
- Report upcoming live music and events.
- Explain reservations, walk-in policy, large-group gratuity, and private-event / chili-to-go options.
- Share the restaurant's history, Frank X. Tolbert's legacy, and the Terlingua Chili Cook-Off connection.
- Send someone to online ordering for pickup or delivery.
- Answer dietary questions, including vegetarian options and the gluten-free menu.

## Key facts

- **Address:** ${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}
- **Phone:** ${business.phoneDisplay}
- **Email:** ${business.email}
- **Hours:** Open daily from 11:00 AM. Mon 11–9, Tue 11–10, Wed–Thu 11–11, Fri–Sat 11–midnight, Sun 11–9. Closing times vary; call to confirm.
- **Price range:** ${business.priceRange}
- **Service:** Dine-in, pickup, and delivery.
- **Reservations:** Walk-ins welcome; call ${business.phoneDisplay}.

## Required inputs

- To check availability or make a reservation: preferred date, time, and party size. Then call ${business.phoneDisplay}; there is no online reservation system.
- To place an order: items, quantity, and pickup or delivery preference. Use the online ordering link.
- To answer menu or dietary questions: the specific dish or dietary restriction.

## Constraints

- Hours and closing times can change, especially on holidays. Call ${business.phoneDisplay} before promising a table or a closing time.
- Menu items and prices can change. The Markdown menu is transcribed from the current PDF; confirm unusual requests or allergy needs by phone.
- ${business.groupPolicy}
- ${business.dietary}
- Live-music schedules change. Check the calendar and call to confirm show times.
- Do not invent menu items, prices, hours, or event details that are not in the linked documents.

## Key documentation

- [Quick facts and home](${getAbsolutePathUrl("/index.md")})
- [Full site text](${getAbsolutePathUrl("/llms-full.txt")})
- [Dinner menu](${getAbsolutePathUrl("/menu.md")})
- [Brunch menu](${getAbsolutePathUrl("/brunch-menu.md")})
- [Events calendar](${getAbsolutePathUrl("/calendar.md")})
- [About and history](${getAbsolutePathUrl("/about.md")})
- [News and stories](${getAbsolutePathUrl("/posts.md")})
- [Online ordering](${business.orderUrl})
`;
}
