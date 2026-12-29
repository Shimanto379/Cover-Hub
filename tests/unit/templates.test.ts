import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { DOCUMENT_TYPES } from "@/lib/schemas/cover";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";
import {
  createDefaultCoverData,
  getPresetsByDocType,
  TEMPLATE_PRESETS,
} from "@/lib/templates/presets";

describe("Template catalog", () => {
  it("provides >= 3 templates for academic types and >= 2 for other types", () => {
    for (const dt of DOCUMENT_TYPES) {
      const presets = getPresetsByDocType(dt);
      const minExpected = DOCUMENT_TYPE_CONFIGS[dt].isAcademic ? 3 : 2;
      expect(presets.length).toBeGreaterThanOrEqual(minExpected);
      expect(presets.some((p) => p.isBw)).toBe(true);
    }
  });

  it("never marks any template as official or premium", () => {
    for (const tpl of TEMPLATE_PRESETS) {
      expect(tpl.isPremium).toBe(false);
      expect(tpl.nameEn.toLowerCase()).not.toContain("official");
    }
  });
});

describe("CoverPageRenderer", () => {
  it("renders Bengali conjuncts, 8 group members, long titles, and missing logos", () => {
    const preset = getPresetsByDocType("lab_report")[0];
    const data = createDefaultCoverData("lab_report", "bn");
    data.fields.experimentName = "ক্ষ জ্ঞ ঞ্চ ন্দ্র র্ক স্ত্রী কৌশল প্রতিবেদন — দীর্ঘ শিরোনাম পরীক্ষা";
    data.fields.groupMembers = Array.from({ length: 8 }, (_, i) => `${i + 1}. Member ${i + 1}`).join(
      "\n"
    );
    data.logoDataUrl = "";
    data.includeLabIndex = true;

    const html = renderToStaticMarkup(
      React.createElement(CoverPageRenderer, { layout: preset.layout, data })
    );

    expect(html).toContain("ক্ষ জ্ঞ ঞ্চ ন্দ্র র্ক স্ত্রী কৌশল প্রতিবেদন");
    expect(html).toContain("Member ৮");
    expect(html).toContain("সূচিপত্র");
  });
});
