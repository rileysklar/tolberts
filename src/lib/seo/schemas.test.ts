import { describe, expect, it, vi } from "vitest";
import { generateEventSchemas } from "./schemas";

/** Build the shape `generateEventSchemas` consumes (a GraphQL edge). */
function edge(overrides: Record<string, unknown> = {}) {
  return {
    node: {
      postTypeEvent: {
        primaryHeader: "Zoe Cimino Band",
        date: "Tue, December 8, 2026",
        startTime: "7:30 pm",
        endTime: "9:45 pm",
        endDate: null,
        description: "Classic Rock, Blues and Soul",
        ...overrides,
      },
    },
  };
}

describe("generateEventSchemas - event times", () => {
  // Regression: `new Date("Tue, December 8, 2026 7:30 pm")` was read in the
  // runtime zone (UTC on Netlify) and advertised every show six hours early.
  it("reports the real UTC instant for a Central start and end", () => {
    const [schema] = generateEventSchemas([edge()]);

    expect(schema.startDate).toBe("2026-12-09T01:30:00.000Z");
    expect(schema.endDate).toBe("2026-12-09T03:45:00.000Z");
  });

  it("uses the daylight-saving offset in summer", () => {
    const [schema] = generateEventSchemas([
      edge({
        date: "Tue, July 14, 2026",
        startTime: "7:30 pm",
        endTime: "9:45 pm",
      }),
    ]);

    expect(schema.startDate).toBe("2026-07-15T00:30:00.000Z");
    expect(schema.endDate).toBe("2026-07-15T02:45:00.000Z");
  });

  it("rolls an overnight set onto the end date", () => {
    const [schema] = generateEventSchemas([
      edge({
        date: "Sat, December 12, 2026",
        endDate: "Sun, December 13, 2026",
        startTime: "9:00 pm",
        endTime: "1:00 am",
      }),
    ]);

    expect(schema.startDate).toBe("2026-12-13T03:00:00.000Z");
    expect(schema.endDate).toBe("2026-12-13T07:00:00.000Z");
  });

  it("keeps end after start when an overnight event omits its end date", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const [schema] = generateEventSchemas([
      edge({
        date: "Sat, December 12, 2026",
        endDate: null,
        startTime: "9:00 pm",
        endTime: "1:00 am",
      }),
    ]);

    expect(new Date(schema.endDate).getTime()).toBeGreaterThan(
      new Date(schema.startDate).getTime(),
    );

    warn.mockRestore();
  });

  it("falls back to a two-hour slot when end time is missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const [schema] = generateEventSchemas([edge({ endTime: null })]);

    expect(
      new Date(schema.endDate).getTime() - new Date(schema.startDate).getTime(),
    ).toBe(2 * 60 * 60 * 1000);

    warn.mockRestore();
  });
});

describe("generateEventSchemas - malformed input", () => {
  it("returns an empty list for non-array input", () => {
    expect(generateEventSchemas(null)).toEqual([]);
    expect(generateEventSchemas(undefined)).toEqual([]);
  });

  it("skips events missing the fields schema.org requires", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(generateEventSchemas([edge({ startTime: null })])).toEqual([]);
    expect(generateEventSchemas([edge({ date: null })])).toEqual([]);
    expect(generateEventSchemas([{ node: {} }])).toEqual([]);

    warn.mockRestore();
  });
});
