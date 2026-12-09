/**
 * Every event in the CMS is a wall-clock time at the restaurant in Grapevine,
 * Texas. Server runtimes are not: Netlify Functions run in UTC. Any "is this
 * still upcoming?" decision therefore has to resolve "today" in the site's
 * timezone instead of trusting `new Date()`'s local day.
 */

export const SITE_TIME_ZONE = "America/Chicago";

export interface ZonedDateParts {
  /** Calendar year, e.g. 2026 */
  year: number;
  /** 1-12 */
  month: number;
  /** 1-31 */
  day: number;
  /** 0-23 */
  hour: number;
  /** 0-59 */
  minute: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  const existing = formatters.get(timeZone);

  if (existing) {
    return existing;
  }

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    // Request 24-hour output and normalize below. Some ICU builds render
    // midnight as "24" even with hour12: false.
    hour12: false,
  });

  formatters.set(timeZone, formatter);

  return formatter;
}

/**
 * Read the wall-clock parts of an instant in a specific timezone.
 */
export function getZonedParts(
  date: Date,
  timeZone: string = SITE_TIME_ZONE,
): ZonedDateParts {
  const parts = formatterFor(timeZone).formatToParts(date);

  const read = (type: string): number => {
    const part = parts.find((candidate) => candidate.type === type);
    const value = part ? Number(part.value) : Number.NaN;

    return Number.isNaN(value) ? Number.NaN : value;
  };

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    // "24:00" means 00:00 of the same day.
    hour: read("hour") % 24,
    minute: read("minute"),
  };
}

const MS_PER_DAY = 86_400_000;

/**
 * Convert a plain calendar date to a day number so two dates can be compared
 * without involving a clock. Anchoring at UTC keeps the arithmetic free of
 * daylight-saving jumps.
 */
export function dayOrdinal(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

/**
 * Day number for the calendar date a Date object represents locally.
 *
 * `parseEventDate` builds its Dates from explicit year/month/day numbers, so
 * these accessors return the intended calendar date no matter which timezone
 * the process happens to run in.
 */
export function localDayOrdinal(date: Date): number {
  return dayOrdinal(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
