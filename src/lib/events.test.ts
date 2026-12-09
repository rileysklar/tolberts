import { describe, expect, it, vi } from "vitest";
import { parseClockTime, parseEventDate, processAndSortEvents } from "./events";

interface NodeOverrides {
  date?: string | null;
  endDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  primaryHeader?: string;
}

/** Build the GraphQL edge shape `getEvents()` returns. */
function event({
  date = "Tue, December 15, 2026",
  endDate = null,
  startTime = "7:30 pm",
  endTime = "9:45 pm",
  primaryHeader = "Band",
}: NodeOverrides = {}) {
  return {
    node: {
      id: primaryHeader,
      postTypeEvent: {
        primaryHeader,
        date,
        endDate,
        startTime,
        endTime,
      },
    },
  };
}

// All "now" values are instants; the assertions describe what the restaurant
// considers "today", so they hold under any process timezone.
const NOW_631PM_CST = new Date("2026-12-09T00:31:00Z"); // Dec 8, 6:31 PM Central
const NOW_1159PM_CST = new Date("2026-12-09T05:59:00Z"); // Dec 8, 11:59 PM Central
const NOW_1AM_CST = new Date("2026-12-09T07:00:00Z"); // Dec 9, 1:00 AM Central
const NOW_3AM_CST = new Date("2026-12-09T09:00:00Z"); // Dec 9, 3:00 AM Central
const NOW_1131PM_CDT = new Date("2026-06-15T04:31:00Z"); // Jun 14, 11:31 PM CDT

function titles(events: ReturnType<typeof processAndSortEvents>) {
  return events.map((entry) => entry.node.postTypeEvent?.primaryHeader);
}

describe("processAndSortEvents - same-day events", () => {
  // Regression: Netlify Functions run in UTC, so `setHours(0,0,0,0)` on a
  // fresh Date rolled "today" over at 6 PM Central. Today's show vanished
  // every evening.
  it("keeps today's event at 6:31 PM Central", () => {
    const result = processAndSortEvents(
      [
        event({ date: "Wed, December 9, 2026", primaryHeader: "Tomorrow" }),
        event({ date: "Tue, December 8, 2026", primaryHeader: "Tonight" }),
      ],
      NOW_631PM_CST,
    );

    expect(titles(result)).toEqual(["Tonight", "Tomorrow"]);
  });

  it("keeps today's event one minute before midnight Central", () => {
    const result = processAndSortEvents(
      [event({ date: "Tue, December 8, 2026" })],
      NOW_1159PM_CST,
    );

    expect(result).toHaveLength(1);
  });

  it("still lists the event at 1 AM while the 2 AM cutoff has not passed", () => {
    const result = processAndSortEvents(
      [event({ date: "Tue, December 8, 2026" })],
      NOW_1AM_CST,
    );

    expect(result).toHaveLength(1);
  });

  it("retires the event after the 2 AM cutoff", () => {
    const result = processAndSortEvents(
      [event({ date: "Tue, December 8, 2026" })],
      NOW_3AM_CST,
    );

    expect(result).toHaveLength(0);
  });

  it("rolls the cutoff at 6 PM during daylight saving time too", () => {
    const result = processAndSortEvents(
      [event({ date: "Sun, June 14, 2026" })],
      NOW_1131PM_CDT,
    );

    expect(result).toHaveLength(1);
  });

  it("retires the previous day under daylight saving time", () => {
    const result = processAndSortEvents(
      [event({ date: "Sat, June 13, 2026" })],
      NOW_1131PM_CDT,
    );

    expect(result).toHaveLength(0);
  });
});

describe("processAndSortEvents - end_date", () => {
  const overnight = event({
    date: "Sat, December 12, 2026",
    endDate: "Sun, December 13, 2026",
    startTime: "9:00 pm",
    endTime: "1:00 am",
  });

  it("keeps an overnight set listed through the following night", () => {
    const result = processAndSortEvents(
      [overnight],
      new Date("2026-12-14T04:59:00Z"), // Dec 13, 10:59 PM Central
    );

    expect(result).toHaveLength(1);
  });

  it("retires it at 2 AM after the end date", () => {
    const result = processAndSortEvents(
      [overnight],
      new Date("2026-12-14T09:00:00Z"), // Dec 14, 3:00 AM Central
    );

    expect(result).toHaveLength(0);
  });

  it("does not hide an event whose end date is unreadable", () => {
    for (const endDate of ["", null, "garbage", "Mon, January 1, 2024"]) {
      const result = processAndSortEvents(
        [event({ date: "Tue, December 15, 2026", endDate })],
        NOW_631PM_CST,
      );

      expect(result, `endDate=${JSON.stringify(endDate)}`).toHaveLength(1);
    }
  });
});

describe("processAndSortEvents - ordering", () => {
  it("sorts by date then by start time", () => {
    const result = processAndSortEvents(
      [
        event({
          date: "Tue, December 15, 2026",
          primaryHeader: "Later Day",
          startTime: "7:00 pm",
        }),
        event({
          date: "Tue, December 15, 2026",
          primaryHeader: "Late Show",
          startTime: "9:00 pm",
        }),
        event({
          date: "Mon, December 14, 2026",
          primaryHeader: "First",
          startTime: "9:00 pm",
        }),
      ],
      NOW_631PM_CST,
    );

    expect(titles(result)).toEqual(["First", "Later Day", "Late Show"]);
  });
});

describe("processAndSortEvents - malformed input", () => {
  it("returns an empty array for empty or missing input", () => {
    expect(processAndSortEvents([], NOW_631PM_CST)).toEqual([]);
    expect(processAndSortEvents(null, NOW_631PM_CST)).toEqual([]);
    expect(processAndSortEvents(undefined, NOW_631PM_CST)).toEqual([]);
  });

  it("skips events with a missing or impossible date", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(
      processAndSortEvents([event({ date: null })], NOW_631PM_CST),
    ).toHaveLength(0);
    expect(
      processAndSortEvents(
        [event({ date: "February 31, 2026" })],
        NOW_631PM_CST,
      ),
    ).toHaveLength(0);

    warn.mockRestore();
  });

  it("skips entries without postTypeEvent", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(
      processAndSortEvents([{ node: { id: "1" } } as never], NOW_631PM_CST),
    ).toHaveLength(0);

    warn.mockRestore();
  });
});

describe("parseEventDate", () => {
  it("accepts the ACF return format with and without a weekday", () => {
    expect(parseEventDate("Tue, December 8, 2026")?.getDate()).toBe(8);
    expect(parseEventDate("December 8, 2026")?.getDate()).toBe(8);
  });

  it("rejects empty and unparseable values", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(parseEventDate(null)).toBeNull();
    expect(parseEventDate("")).toBeNull();
    expect(parseEventDate("2026-12-08")).toBeNull();

    warn.mockRestore();
  });
});

describe("parseClockTime", () => {
  it("converts 12-hour times to 24-hour", () => {
    expect(parseClockTime("7:30 pm")).toEqual({ hour: 19, minute: 30 });
    expect(parseClockTime("12:15 am")).toEqual({ hour: 0, minute: 15 });
    expect(parseClockTime("12:00 pm")).toEqual({ hour: 12, minute: 0 });
    expect(parseClockTime("11:59 pm")).toEqual({ hour: 23, minute: 59 });
  });

  it("rejects unusable values", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(parseClockTime(null)).toBeNull();
    expect(parseClockTime("")).toBeNull();
    expect(parseClockTime("soon")).toBeNull();

    warn.mockRestore();
  });
});
