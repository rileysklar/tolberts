import {
  seoConfig,
  getOgImageUrl,
  getCanonicalUrl,
  getAbsolutePathUrl,
} from "./config";
import { business } from "@/lib/business";
import { parseClockTime, parseEventDate } from "@/lib/events";
import { zonedWallClockToUtc } from "@/lib/siteTime";

export const baseSchema = {
  "@context": "https://schema.org",
  "@type": ["Restaurant", "MusicVenue"],
  name: seoConfig.siteName,
  description: seoConfig.defaultDescription,
  address: {
    "@type": "PostalAddress",
    streetAddress: seoConfig.address.street,
    addressLocality: seoConfig.address.city,
    addressRegion: seoConfig.address.state,
    postalCode: seoConfig.address.zip,
    addressCountry: seoConfig.address.country,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: business.geo.latitude,
    longitude: business.geo.longitude,
  },
  image: getOgImageUrl(),
  telephone: seoConfig.phone,
  url: seoConfig.siteUrl,
  sameAs: [seoConfig.facebookUrl, seoConfig.instagramUrl],
  servesCuisine: business.cuisine,
  menu: getAbsolutePathUrl("/tolberts-menu.pdf"),
  hasMenu: getAbsolutePathUrl("/tolberts-menu.pdf"),
  acceptsReservations: "True",
  priceRange: business.priceRange,
  currenciesAccepted: "USD",
  paymentAccepted: business.paymentAccepted,
  isFamilyFriendly: true,
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${business.address.street}, ${business.address.city}, ${business.address.state} ${business.address.zip}`,
  )}`,
  openingHours: seoConfig.openingHours,
  potentialAction: {
    "@type": "OrderAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: business.orderUrl,
      inLanguage: "en-US",
      actionPlatform: [
        "http://schema.org/DesktopWebPlatform",
        "http://schema.org/MobileWebPlatform",
      ],
    },
  },
};

export function generateEventSchemas(events) {
  if (!events || !Array.isArray(events)) {
    return [];
  }

  return events
    .map((event) => generateSingleEventSchema(event?.node))
    .filter((schema) => schema !== null);
}

function generateSingleEventSchema(event) {
  // Validate required event data
  if (!event?.postTypeEvent) {
    console.warn("Event missing postTypeEvent data:", event);
    return null;
  }

  const eventData = event.postTypeEvent;

  // Validate required fields
  if (!eventData.date || !eventData.startTime || !eventData.primaryHeader) {
    console.warn("Event missing required fields:", eventData);
    return null;
  }

  // Resolve the date and times in the restaurant's timezone. `new Date("Tue,
  // December 8, 2026 7:30 pm")` would be read in the *runtime* zone, which on
  // Netlify is UTC, and would advertise every show six hours early.
  const eventDate = parseEventDate(eventData.date);
  const startClock = parseClockTime(eventData.startTime);

  if (!eventDate || !startClock) {
    console.warn("Failed to parse event start date:", eventData);
    return null;
  }

  const startDate = zonedWallClockToUtc(
    eventDate.getFullYear(),
    eventDate.getMonth() + 1,
    eventDate.getDate(),
    startClock.hour,
    startClock.minute,
  );

  // Create end date with fallback
  // Use endDate if provided (for overnight events), otherwise use start date
  const endDateSource = parseEventDate(eventData.endDate) ?? eventDate;
  const endClock = parseClockTime(eventData.endTime);

  let endDate: Date;

  if (endClock) {
    endDate = zonedWallClockToUtc(
      endDateSource.getFullYear(),
      endDateSource.getMonth() + 1,
      endDateSource.getDate(),
      endClock.hour,
      endClock.minute,
    );
  } else {
    console.warn("Event missing end time, using 2-hour fallback:", eventData);
    endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
  }

  // An end that lands at or before the start would be a schema.org error.
  if (endDate.getTime() <= startDate.getTime()) {
    console.warn(
      "Event end is not after its start, using 2-hour fallback:",
      eventData,
    );
    endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
  }

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: eventData.primaryHeader || "Event at Tolbert's",
    description:
      eventData.description ||
      "Live music event at Tolbert's Restaurant & Chili Parlor",
    image: eventData.image?.sourceUrl || getOgImageUrl(),
    url: getCanonicalUrl("/calendar"),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    organizer: {
      "@type": "Organization",
      name: seoConfig.siteName,
      url: seoConfig.siteUrl,
    },
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    location: {
      "@type": "Place",
      name: seoConfig.siteName,
      address: {
        "@type": "PostalAddress",
        streetAddress: seoConfig.address.street,
        addressLocality: seoConfig.address.city,
        addressRegion: seoConfig.address.state,
        postalCode: seoConfig.address.zip,
        addressCountry: seoConfig.address.country,
      },
    },
    performer: {
      "@type": "MusicGroup",
      name: eventData.primaryHeader || "Live Music",
      description: eventData.secondaryHeader || "Live music performance",
    },
  };
}
