import { business, schemaOpeningHours } from "@/lib/business";

// Centralized SEO configuration with intelligent defaults. Business facts come
// from `src/lib/business.ts` so the site, structured data, and agent-facing
// Markdown stay in sync.
export const seoConfig = {
  // Site identity
  siteName: business.name,
  siteUrl: business.url,

  // Default meta
  defaultTitle:
    "Tolbert's Restaurant & Chili Parlor | Best Chili in Grapevine, TX",
  defaultDescription:
    "Tolbert's Restaurant is a family-owned restaurant in Grapevine, Texas serving the best chili in Texas with live music, great food, and drinks since 1976.",

  // Images (relative paths, will be combined with siteUrl)
  defaultOgImage: "/tolbs-outside.jpg",
  logoWhite: "/logo-white.png",
  logoBlack: "/logo-black.png",

  // Social
  twitterHandle: "@tolbertsrestaurant",
  facebookUrl: business.socials.facebook,
  instagramUrl: business.socials.instagram,

  // Contact
  phone: "+1-817-421-4888",
  phoneDisplay: business.phoneDisplay,
  email: business.email,

  // Address
  address: business.address,

  // Business hours (schema.org format)
  openingHours: schemaOpeningHours,
} as const;

// Helper to build absolute URLs
export function getAbsoluteUrl(path: string): string {
  const base = seoConfig.siteUrl.replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

// Absolute URL for a concrete file path (e.g. `/about.md`) without adding the
// trailing slash that `getCanonicalUrl` enforces for pages.
export function getAbsolutePathUrl(path: string): string {
  return getAbsoluteUrl(path);
}

// Map an HTML route to its clean Markdown alternate. Only routes that have a
// matching `*.md` endpoint are advertised in `<link rel="alternate">`.
export function getMarkdownAlternate(pathname: string): string | null {
  const clean = pathname.replace(/\/$/, "") || "/";

  if (clean === "/") return "/index.md";
  if (
    ["/about", "/calendar", "/menu", "/brunch-menu", "/posts"].includes(clean)
  ) {
    return `${clean}.md`;
  }
  if (clean.startsWith("/posts/")) return `${clean}.md`;

  return null;
}

// Helper to get OG image URL (always absolute)
export function getOgImageUrl(imagePath?: string): string {
  return getAbsoluteUrl(imagePath || seoConfig.defaultOgImage);
}

// Normalize any internal path or absolute URL into a single canonical URL.
// Trailing slashes are enforced so the canonical matches the served URL and
// the generated sitemap (e.g. /about -> /about/), while the root stays "/".
export function getCanonicalUrl(input?: string): string {
  const base = seoConfig.siteUrl.replace(/\/$/, "");
  if (!input) return `${base}/`;

  let pathname: string;
  try {
    pathname = new URL(input).pathname;
  } catch {
    pathname = input;
  }

  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  if (pathname !== "/" && !pathname.endsWith("/")) pathname = `${pathname}/`;

  return `${base}${pathname}`;
}

// Type for meta tags
export interface MetaTags {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  url?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  twitterHandle?: string;
  schemaData?: object[];
  noindex?: boolean;
}

// Build complete meta tags with defaults
export function buildMetaTags(
  partial: MetaTags,
): Required<
  Omit<MetaTags, "schemaData" | "noindex" | "publishedTime" | "modifiedTime">
> &
  Pick<MetaTags, "schemaData" | "noindex" | "publishedTime" | "modifiedTime"> {
  return {
    title: partial.title || seoConfig.defaultTitle,
    description: partial.description || seoConfig.defaultDescription,
    image: getOgImageUrl(partial.image),
    imageAlt: partial.imageAlt || seoConfig.siteName,
    url: getCanonicalUrl(partial.url),
    type: partial.type || "website",
    publishedTime: partial.publishedTime,
    modifiedTime: partial.modifiedTime,
    tags: partial.tags ?? [],
    twitterHandle: partial.twitterHandle || seoConfig.twitterHandle,
    schemaData: partial.schemaData,
    noindex: partial.noindex,
  };
}

export type SeoConfig = typeof seoConfig;
