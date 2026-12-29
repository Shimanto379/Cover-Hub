import { describe, expect, it } from "vitest";
import { formatCoverDate, toBengaliDigits } from "@/lib/i18n/format";

describe("toBengaliDigits", () => {
  it("converts ASCII digits to Bengali digits", () => {
    expect(toBengaliDigits("2026-12-29")).toBe("২০২৬-১২-২৯");
    expect(toBengaliDigits(1234567890)).toBe("১২৩৪৫৬৭৮৯০");
  });

  it("preserves non-digit characters", () => {
    expect(toBengaliDigits("CSE-101 (Batch 24)")).toBe("CSE-১০১ (Batch ২৪)");
  });
});

describe("formatCoverDate", () => {
  it("formats ISO dates in English", () => {
    expect(formatCoverDate("2026-12-29", { lang: "en" })).toBe("29 December 2026");
  });

  it("formats ISO dates in Bengali with Bengali digits by default", () => {
    expect(formatCoverDate("2026-12-29", { lang: "bn" })).toBe("২৯ ডিসেম্বর, ২০২৬");
  });

  it("supports Bengali month with English digits when requested", () => {
    expect(
      formatCoverDate("2026-01-05", { lang: "bn", useBengaliDigits: false })
    ).toBe("5 জানুয়ারি, 2026");
  });
});
