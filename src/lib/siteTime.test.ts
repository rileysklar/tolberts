import { describe, expect, it } from "vitest";
import {
  formatContentDate,
  getOffsetMinutes,
  zonedWallClockToUtc,
} from "./siteTime";

/**
 * These assertions are deliberately absolute: they describe the same instant
 * no matter which timezone the test process runs in. That is the whole point
 * of the module, so the suite is meaningful under any TZ (CI runs it under
 * two).
 */
describe("getOffsetMinutes", () => {
  it("reports CST in winter", () => {
    expect(getOffsetMinutes(new Date("2026-12-09T00:31:00Z"))).toBe(-360);
  });

  it("reports CDT in summer", () => {
    expect(getOffsetMinutes(new Date("2026-07-15T00:30:00Z"))).toBe(-300);
  });

  it("switches within a few hours of the March DST change", () => {
    const before = getOffsetMinutes(new Date("2026-03-08T07:00:00Z")); // 1 AM CST
    const after = getOffsetMinutes(new Date("2026-03-08T09:00:00Z")); // 4 AM CDT

    expect(before).toBe(-360);
    expect(after).toBe(-300);
  });
});

describe("zonedWallClockToUtc", () => {
  it("maps a winter evening show to UTC", () => {
    // 7:30 PM CST on Dec 8 is 01:30 UTC on Dec 9.
    expect(zonedWallClockToUtc(2026, 12, 8, 19, 30).toISOString()).toBe(
      "2026-12-09T01:30:00.000Z",
    );
  });

  it("maps a summer evening show to UTC", () => {
    // 7:30 PM CDT on Jul 14 is 00:30 UTC on Jul 15.
    expect(zonedWallClockToUtc(2026, 7, 14, 19, 30).toISOString()).toBe(
      "2026-07-15T00:30:00.000Z",
    );
  });

  it("keeps a late show on the same UTC day when it should", () => {
    // 9:00 PM CST on Dec 12 is 03:00 UTC on Dec 13.
    expect(zonedWallClockToUtc(2026, 12, 12, 21, 0).toISOString()).toBe(
      "2026-12-13T03:00:00.000Z",
    );
  });

  it("handles the December year boundary", () => {
    expect(zonedWallClockToUtc(2026, 12, 31, 21, 0).toISOString()).toBe(
      "2027-01-01T03:00:00.000Z",
    );
  });

  it("returns a Date that reads back as the intended wall clock", () => {
    const instant = zonedWallClockToUtc(2026, 12, 8, 19, 30);

    // 19:30 Central == 01:30 UTC next day.
    expect(instant.getUTCHours()).toBe(1);
    expect(instant.getUTCDate()).toBe(9);
  });
});

describe("formatContentDate", () => {
  // Frontmatter "pubDate: 2026-08-28" is parsed to midnight UTC. Formatting it
  // in a local zone used to render 8/27 for anyone west of UTC.
  const published = new Date("2026-08-28T00:00:00.000Z");

  it("renders the authored date, not the previous day", () => {
    expect(formatContentDate(published)).toBe("8/28/2026");
  });

  it("supports a long style for article pages", () => {
    expect(formatContentDate(published, "long")).toBe("August 28, 2026");
  });

  it("keeps the year at a year boundary", () => {
    expect(formatContentDate(new Date("2027-01-01T00:00:00.000Z"))).toBe(
      "1/1/2027",
    );
  });

  it("renders nothing rather than 'Invalid Date'", () => {
    expect(formatContentDate(new Date("nope"))).toBe("");
  });
});
