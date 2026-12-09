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

    return part ? Number(part.value) : Number.NaN;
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
const MS_PER_MINUTE = 60_000;

/**
 * Offset of `timeZone` from UTC, in minutes, at a given instant.
 * Chicago is -360 during CST and -300 during CDT.
 */
export function getOffsetMinutes(
  date: Date,
  timeZone: string = SITE_TIME_ZONE,
): number {
  const parts = getZonedParts(date, timeZone);
  const wallClockAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
  );

  // Compare at minute resolution: the formatter does not expose seconds.
  const instantToTheMinute =
    Math.floor(date.getTime() / MS_PER_MINUTE) * MS_PER_MINUTE;

  return Math.round((wallClockAsUtc - instantToTheMinute) / MS_PER_MINUTE);
}

/**
 * Turn a wall-clock time at the restaurant ("7:30 PM on December 8") into the
 * UTC instant it refers to.
 *
 * The offset depends on the instant and the instant depends on the offset, so
 * resolve it with an initial guess and one correction. A single correction
 * covers both DST regimes; an ambiguous hour during the autumn change either
 * resolves to the first occurrence or is shifted a few minutes, which is
 * immaterial for a show that starts in the evening.
 */
export function zonedWallClockToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string = SITE_TIME_ZONE,
): Date {
  const naiveUtc = Date.UTC(year, month - 1, day, hour, minute);

  const guessedOffset = getOffsetMinutes(new Date(naiveUtc), timeZone);
  const firstInstant = naiveUtc - guessedOffset * MS_PER_MINUTE;

  const settledOffset = getOffsetMinutes(new Date(firstInstant), timeZone);
  const instant =
    settledOffset === guessedOffset
      ? firstInstant
      : naiveUtc - settledOffset * MS_PER_MINUTE;

  return new Date(instant);
}

/**
 * Convert a plain calendar date to a day number so two dates can be compared
 * without involving a clock. Anchoring at UTC keeps the arithmetic free of
 * daylight-saving jumps.
 */
export function dayOrdinal(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

const contentDateFormatters = {
  short: new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }),
  long: new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
} as const;

export type ContentDateStyle = keyof typeof contentDateFormatters;

/**
 * Format an authored content date for display.
 *
 * Frontmatter dates are date-only ("2026-08-28") and `z.date()` anchors them at
 * midnight UTC, so formatting them in a local zone renders the *previous* day
 * for anyone west of UTC. Pinning the formatter to UTC keeps the output equal
 * to the date the editor wrote, on every machine and every server.
 */
export function formatContentDate(
  date: Date,
  style: ContentDateStyle = "short",
): string {
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return contentDateFormatters[style].format(date);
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
