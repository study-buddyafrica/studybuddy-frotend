import {
  EAT_TIMEZONE,
  formatEATDate,
  formatEATDateTime,
  formatEATTime,
} from "@/utils/dateUtils";

describe("dateUtils (Africa/Nairobi EAT)", () => {
  it("formats UTC ISO timestamps in Africa/Nairobi (UTC+3) with EAT suffix", () => {
    const result: string = formatEATDateTime("2026-11-26T11:00:00Z");
    expect(EAT_TIMEZONE).toBe("Africa/Nairobi");
    expect(result).toContain("2026");
    expect(result).toContain("Nov");
    expect(result).toContain("26");
    expect(result).toMatch(/02:00\s*pm/i);
    expect(result.endsWith(" EAT")).toBe(true);
  });

  it("returns '--' for empty or invalid dates", () => {
    expect(formatEATDateTime(null)).toBe("--");
    expect(formatEATDateTime("")).toBe("--");
    expect(formatEATDateTime("not-a-date")).toBe("--");
    expect(formatEATDate(undefined)).toBe("--");
    expect(formatEATTime("bad")).toBe("--");
  });
});
