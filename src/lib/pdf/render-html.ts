import fs from "node:fs";
import path from "node:path";
import React from "react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import type { CoverData, FontFamilyKey, TemplateLayout } from "@/lib/schemas/cover";

const fontCache = new Map<string, string>();

function readFontBase64(fileName: string): string {
  const cached = fontCache.get(fileName);
  if (cached) return cached;
  const fullPath = path.join(process.cwd(), "public", "fonts", fileName);
  if (!fs.existsSync(fullPath)) return "";
  const b64 = fs.readFileSync(fullPath).toString("base64");
  fontCache.set(fileName, b64);
  return b64;
}

function buildFontFaceRule(
  familyVarName: string,
  cssFamily: string,
  files: Array<{ file: string; weight: number }>
): string {
  return files
    .map(({ file, weight }) => {
      const b64 = readFontBase64(file);
      if (!b64) return "";
      return `
@font-face {
  font-family: '${cssFamily}';
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url('data:font/woff2;base64,${b64}') format('woff2');
}
:root { ${familyVarName}: '${cssFamily}'; }`;
    })
    .join("\n");
}

function collectUsedFontCss(layout: TemplateLayout): string {
  const used = new Set<FontFamilyKey>([
    layout.styles.fontFamily,
    "noto_sans_bengali",
    "inter",
  ]);
  for (const b of layout.blocks) {
    if (b.style.fontFamily) used.add(b.style.fontFamily);
  }

  const parts: string[] = [];

  if (used.has("inter")) {
    parts.push(
      buildFontFaceRule("--font-inter", "InterLocal", [
        { file: "inter-latin-400-normal.woff2", weight: 400 },
        { file: "inter-latin-600-normal.woff2", weight: 600 },
        { file: "inter-latin-700-normal.woff2", weight: 700 },
      ])
    );
  }

  if (used.has("tinos")) {
    parts.push(
      buildFontFaceRule("--font-tinos", "TinosLocal", [
        { file: "tinos-latin-400-normal.woff2", weight: 400 },
        { file: "tinos-latin-700-normal.woff2", weight: 700 },
      ])
    );
  }

  if (used.has("noto_sans_bengali")) {
    parts.push(
      buildFontFaceRule("--font-noto-sans-bengali", "NotoSansBengaliLocal", [
        { file: "noto-sans-bengali-bengali-400-normal.woff2", weight: 400 },
        { file: "noto-sans-bengali-latin-400-normal.woff2", weight: 400 },
        { file: "noto-sans-bengali-bengali-600-normal.woff2", weight: 600 },
        { file: "noto-sans-bengali-bengali-700-normal.woff2", weight: 700 },
      ])
    );
  }

  if (used.has("noto_serif_bengali")) {
    parts.push(
      buildFontFaceRule("--font-noto-serif-bengali", "NotoSerifBengaliLocal", [
        { file: "noto-serif-bengali-bengali-400-normal.woff2", weight: 400 },
        { file: "noto-serif-bengali-latin-400-normal.woff2", weight: 400 },
        { file: "noto-serif-bengali-bengali-600-normal.woff2", weight: 600 },
        { file: "noto-serif-bengali-bengali-700-normal.woff2", weight: 700 },
      ])
    );
  }

  if (used.has("hind_siliguri")) {
    parts.push(
      buildFontFaceRule("--font-hind-siliguri", "HindSiliguriLocal", [
        { file: "hind-siliguri-bengali-400-normal.woff2", weight: 400 },
        { file: "hind-siliguri-latin-400-normal.woff2", weight: 400 },
        { file: "hind-siliguri-bengali-600-normal.woff2", weight: 600 },
        { file: "hind-siliguri-bengali-700-normal.woff2", weight: 700 },
      ])
    );
  }

  return parts.join("\n");
}

export async function renderCoverHtmlForPdf(
  layout: TemplateLayout,
  data: CoverData
): Promise<string> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const markup = renderToStaticMarkup(
    React.createElement(CoverPageRenderer, { layout, data, scale: 1 })
  );
  const fontCss = collectUsedFontCss(layout);

  return `<!DOCTYPE html>
<html lang="${data.docLanguage}">
<head>
  <meta charset="utf-8" />
  <style>
    ${fontCss}
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; padding: 0; background: #ffffff; }
  </style>
</head>
<body>
  ${markup}
</body>
</html>`;
}
