import { describe, expect, it } from "vitest";
import { coverDataSchema, templateLayoutSchema } from "@/lib/schemas/cover";
import { escapeHtml } from "@/lib/security/escape";
import { checkRateLimit } from "@/lib/security/rate-limit";

describe("coverDataSchema", () => {
  it("accepts valid PNG/JPEG/WebP data URLs and rejects SVG", () => {
    const valid = coverDataSchema.safeParse({
      logoDataUrl: "data:image/png;base64,iVBORw0KGgo=",
    });
    expect(valid.success).toBe(true);

    const svgAttempt = coverDataSchema.safeParse({
      logoDataUrl: "data:image/svg+xml;base64,PHN2Zz4=",
    });
    expect(svgAttempt.success).toBe(false);
  });
});

describe("templateLayoutSchema", () => {
  it("validates a minimal A4 assignment template layout", () => {
    const result = templateLayoutSchema.safeParse({
      schemaVersion: 1,
      docType: "assignment",
      page: { size: "A4", widthMm: 210, heightMm: 297 },
      styles: {},
      blocks: [{ id: "inst", type: "institution", bindings: ["institution"] }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid hex colors", () => {
    const result = templateLayoutSchema.safeParse({
      schemaVersion: 1,
      docType: "assignment",
      page: { size: "A4", widthMm: 210, heightMm: 297 },
      styles: { primaryColor: "red" },
      blocks: [{ id: "inst", type: "institution" }],
    });
    expect(result.success).toBe(false);
  });
});

describe("security helpers", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
  });

  it("enforces rate limits per key", () => {
    const key = `test-key-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});
