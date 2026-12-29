import React from "react";
import type {
  CoverData,
  FontFamilyKey,
  TemplateBlock,
  TemplateLayout,
} from "@/lib/schemas/cover";
import { formatCoverDate, toBengaliDigits } from "@/lib/i18n/format";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";

const FONT_CSS_MAP: Record<FontFamilyKey, string> = {
  inter: "var(--font-inter), var(--font-noto-sans-bengali), sans-serif",
  tinos: "var(--font-tinos), var(--font-noto-serif-bengali), serif",
  noto_sans_bengali: "var(--font-noto-sans-bengali), var(--font-inter), sans-serif",
  noto_serif_bengali: "var(--font-noto-serif-bengali), var(--font-tinos), serif",
  hind_siliguri: "var(--font-hind-siliguri), var(--font-inter), sans-serif",
};

interface CoverPageRendererProps {
  layout: TemplateLayout;
  data: CoverData;
  /** Optional CSS zoom scale for thumbnails or responsive preview */
  scale?: number;
  /** Optional id for DOM measurement (e.g., overflow detection) */
  pageRef?: React.Ref<HTMLDivElement>;
}

function getFieldLabel(
  key: string,
  data: CoverData,
  docType: TemplateLayout["docType"]
): string {
  if (data.fieldLabels[key]) return data.fieldLabels[key];
  const cfg = DOCUMENT_TYPE_CONFIGS[docType];
  const found = cfg.fields.find((f) => f.key === key);
  if (!found) return key;
  return data.docLanguage === "bn" ? found.labelBn : found.labelEn;
}

function formatValue(
  key: string,
  raw: string,
  data: CoverData,
  docType: TemplateLayout["docType"]
): string {
  if (!raw) return "";
  const cfg = DOCUMENT_TYPE_CONFIGS[docType];
  const fieldDef = cfg.fields.find((f) => f.key === key);
  if (fieldDef?.type === "date") {
    return formatCoverDate(raw, {
      lang: data.docLanguage,
      useBengaliDigits: data.useBengaliDigits,
    });
  }
  return data.useBengaliDigits ? toBengaliDigits(raw) : raw;
}

function getVisibleValue(
  key: string,
  data: CoverData,
  docType: TemplateLayout["docType"]
): string {
  if (data.hiddenFields.includes(key)) return "";
  return formatValue(key, data.fields[key] ?? "", data, docType).trim();
}

export function CoverPageRenderer({
  layout,
  data,
  scale = 1,
  pageRef,
}: CoverPageRendererProps) {
  const { styles, blocks, docType } = layout;
  const bw = styles.bwMode;
  const primary = bw ? "#000000" : styles.primaryColor;
  const accent = bw ? "#000000" : styles.accentColor;
  const text = bw ? "#000000" : styles.textColor;
  const borderColor = bw ? "#000000" : styles.borderColor;
  const baseFont = FONT_CSS_MAP[styles.fontFamily] ?? FONT_CSS_MAP.inter;

  const isBn = data.docLanguage === "bn";
  const submittedByHeading = isBn ? "উপস্থাপনায়" : "Submitted By";
  const submittedToHeading = isBn ? "তত্ত্বাবধানে / প্রাপক" : "Submitted To";

  const renderBorder = () => {
    if (styles.borderStyle === "none") return null;
    const inset = `${styles.borderInsetMm}mm`;

    if (styles.borderStyle === "double") {
      return (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset,
            border: `${styles.borderWidthPx}px double ${borderColor}`,
            pointerEvents: "none",
          }}
        />
      );
    }

    if (styles.borderStyle === "decorative") {
      return (
        <>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset,
              border: `${styles.borderWidthPx}px solid ${borderColor}`,
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: `calc(${inset} + 2.2mm)`,
              border: `1px solid ${accent}`,
              pointerEvents: "none",
            }}
          />
        </>
      );
    }

    return (
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset,
          border: `${styles.borderWidthPx}px solid ${borderColor}`,
          pointerEvents: "none",
        }}
      />
    );
  };

  const renderBlock = (block: TemplateBlock) => {
    if (!block.visible) return null;

    const blockFont = block.style.fontFamily
      ? FONT_CSS_MAP[block.style.fontFamily]
      : baseFont;
    const align = block.style.align ?? "center";
    const marginTop = block.style.marginTopMm ? `${block.style.marginTopMm}mm` : undefined;
    const marginBottom = block.style.marginBottomMm
      ? `${block.style.marginBottomMm}mm`
      : "4mm";

    switch (block.type) {
      case "logo": {
        if (!data.logoDataUrl) return null;
        const justify =
          styles.logoPosition === "top-left"
            ? "flex-start"
            : styles.logoPosition === "top-right"
              ? "flex-end"
              : "center";
        return (
          <div
            key={block.id}
            style={{
              display: "flex",
              justifyContent: justify,
              marginTop,
              marginBottom,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.logoDataUrl}
              alt="Institution logo"
              style={{
                height: `${styles.logoSizeMm}mm`,
                width: "auto",
                maxWidth: "60mm",
                objectFit: "contain",
              }}
            />
          </div>
        );
      }

      case "institution": {
        const inst = getVisibleValue("institution", data, docType);
        const faculty = getVisibleValue("faculty", data, docType);
        const dept = getVisibleValue("department", data, docType);
        const studentName =
          docType === "cover_letter" ? getVisibleValue("studentName", data, docType) : "";
        const contact =
          docType === "cover_letter"
            ? getVisibleValue("applicantContact", data, docType)
            : "";

        if (!inst && !faculty && !dept && !studentName && !contact) return null;

        return (
          <div
            key={block.id}
            style={{
              textAlign: align,
              fontFamily: blockFont,
              marginTop,
              marginBottom,
            }}
          >
            {(inst || studentName) && (
              <div
                style={{
                  fontSize: `${block.style.fontSizePt ?? 17}pt`,
                  fontWeight: block.style.fontWeight ?? 700,
                  color: block.style.color ?? primary,
                  lineHeight: 1.25,
                  textTransform: docType === "cover_letter" ? "none" : "uppercase",
                  letterSpacing: "0.02em",
                }}
              >
                {inst || studentName}
              </div>
            )}
            {faculty && (
              <div style={{ fontSize: "11pt", marginTop: "1.5mm", color: text }}>
                {faculty}
              </div>
            )}
            {dept && (
              <div
                style={{
                  fontSize: "12pt",
                  fontWeight: 600,
                  marginTop: "1.5mm",
                  color: text,
                }}
              >
                {dept}
              </div>
            )}
            {contact && (
              <div style={{ fontSize: "10pt", marginTop: "1.5mm", color: text }}>
                {contact}
              </div>
            )}
          </div>
        );
      }

      case "document_badge": {
        const badge = getVisibleValue("docBadge", data, docType);
        const num =
          getVisibleValue("assignmentNumber", data, docType) ||
          getVisibleValue("experimentNumber", data, docType);
        if (!badge && !num) return null;

        return (
          <div
            key={block.id}
            style={{
              textAlign: align,
              fontFamily: blockFont,
              marginTop,
              marginBottom,
            }}
          >
            {badge && (
              <span
                style={{
                  display: "inline-block",
                  padding: bw ? "1.5mm 5mm" : "2mm 6mm",
                  border: bw ? `1.5px solid #000000` : `1.5px solid ${accent}`,
                  backgroundColor: bw ? "transparent" : `${accent}12`,
                  color: bw ? "#000000" : primary,
                  fontSize: `${block.style.fontSizePt ?? 13}pt`,
                  fontWeight: block.style.fontWeight ?? 700,
                  letterSpacing: "0.06em",
                  borderRadius: "2px",
                }}
              >
                {badge}
              </span>
            )}
            {num && (
              <div
                style={{
                  marginTop: "2mm",
                  fontSize: "11pt",
                  fontWeight: 600,
                  color: text,
                }}
              >
                {num}
              </div>
            )}
          </div>
        );
      }

      case "title_block": {
        const title =
          getVisibleValue("topic", data, docType) ||
          getVisibleValue("experimentName", data, docType);
        const subtitle = getVisibleValue("subtitle", data, docType);
        const degree = getVisibleValue("degree", data, docType);
        if (!title && !subtitle && !degree) return null;

        return (
          <div
            key={block.id}
            style={{
              textAlign: align,
              fontFamily: blockFont,
              marginTop,
              marginBottom,
            }}
          >
            {title && (
              <div
                style={{
                  fontSize: `${block.style.fontSizePt ?? 15}pt`,
                  fontWeight: block.style.fontWeight ?? 700,
                  color: block.style.color ?? primary,
                  lineHeight: 1.35,
                  whiteSpace: "pre-wrap",
                }}
              >
                {title}
              </div>
            )}
            {subtitle && (
              <div style={{ fontSize: "11pt", marginTop: "2mm", color: text }}>
                {subtitle}
              </div>
            )}
            {degree && (
              <div
                style={{
                  fontSize: "10.5pt",
                  marginTop: "3mm",
                  fontStyle: "italic",
                  color: text,
                  whiteSpace: "pre-wrap",
                }}
              >
                {degree}
              </div>
            )}
          </div>
        );
      }

      case "course_info": {
        const rows = block.bindings
          .map((key) => ({
            key,
            label: getFieldLabel(key, data, docType),
            val: getVisibleValue(key, data, docType),
          }))
          .filter((r) => r.val);

        if (rows.length === 0) return null;

        return (
          <div
            key={block.id}
            style={{
              fontFamily: blockFont,
              marginTop,
              marginBottom,
              borderTop: `1px solid ${bw ? "#000000" : "#cbd5e1"}`,
              borderBottom: `1px solid ${bw ? "#000000" : "#cbd5e1"}`,
              padding: "3mm 0",
              textAlign: align,
            }}
          >
            {rows.map((r) => (
              <div
                key={r.key}
                style={{
                  fontSize: `${block.style.fontSizePt ?? 11}pt`,
                  lineHeight: 1.45,
                  color: text,
                }}
              >
                <span style={{ fontWeight: 600 }}>{r.label}: </span>
                <span>{r.val}</span>
              </div>
            ))}
          </div>
        );
      }

      case "two_column_parties": {
        if (docType === "cover_letter") {
          const employer = getVisibleValue("employer", data, docType);
          if (!employer) return null;
          return (
            <div
              key={block.id}
              style={{
                fontFamily: blockFont,
                marginTop,
                marginBottom,
                fontSize: "11pt",
                whiteSpace: "pre-wrap",
                color: text,
              }}
            >
              {employer}
            </div>
          );
        }

        const byKeys = [
          "studentName",
          "studentId",
          "registrationNo",
          "batch",
          "section",
          "semester",
          "session",
          "labGroup",
          "groupMembers",
          "teamMembers",
        ];
        const toKeys = [
          "recipient",
          "teacherName",
          "teacherDesignation",
          "teacherDepartment",
          "industrySupervisor",
        ];

        const byRows = byKeys
          .filter((k) => block.bindings.includes(k))
          .map((k) => ({
            key: k,
            label: getFieldLabel(k, data, docType),
            val: getVisibleValue(k, data, docType),
          }))
          .filter((r) => r.val);

        const toRows = toKeys
          .filter((k) => block.bindings.includes(k))
          .map((k) => ({
            key: k,
            label: getFieldLabel(k, data, docType),
            val: getVisibleValue(k, data, docType),
          }))
          .filter((r) => r.val);

        if (byRows.length === 0 && toRows.length === 0) return null;

        return (
          <div
            key={block.id}
            style={{
              display: "grid",
              gridTemplateColumns:
                byRows.length > 0 && toRows.length > 0 ? "1fr 1fr" : "1fr",
              gap: "6mm",
              fontFamily: blockFont,
              marginTop,
              marginBottom,
              textAlign: "left",
            }}
          >
            {byRows.length > 0 && (
              <div
                style={{
                  border: `1px solid ${bw ? "#000000" : "#cbd5e1"}`,
                  padding: "3.5mm",
                  borderRadius: "2px",
                }}
              >
                <div
                  style={{
                    fontSize: "10.5pt",
                    fontWeight: 700,
                    color: primary,
                    borderBottom: `1px solid ${bw ? "#000000" : "#e2e8f0"}`,
                    paddingBottom: "1.5mm",
                    marginBottom: "2mm",
                  }}
                >
                  {submittedByHeading}
                </div>
                {byRows.map((r) => (
                  <div
                    key={r.key}
                    style={{
                      fontSize: `${block.style.fontSizePt ?? 10}pt`,
                      lineHeight: 1.45,
                      marginBottom: "1mm",
                      whiteSpace: "pre-wrap",
                      color: text,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{r.label}: </span>
                    <span>{r.val}</span>
                  </div>
                ))}
              </div>
            )}

            {toRows.length > 0 && (
              <div
                style={{
                  border: `1px solid ${bw ? "#000000" : "#cbd5e1"}`,
                  padding: "3.5mm",
                  borderRadius: "2px",
                }}
              >
                <div
                  style={{
                    fontSize: "10.5pt",
                    fontWeight: 700,
                    color: primary,
                    borderBottom: `1px solid ${bw ? "#000000" : "#e2e8f0"}`,
                    paddingBottom: "1.5mm",
                    marginBottom: "2mm",
                  }}
                >
                  {submittedToHeading}
                </div>
                {toRows.map((r) => (
                  <div
                    key={r.key}
                    style={{
                      fontSize: `${block.style.fontSizePt ?? 10}pt`,
                      lineHeight: 1.45,
                      marginBottom: "1mm",
                      whiteSpace: "pre-wrap",
                      color: text,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{r.label}: </span>
                    <span>{r.val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case "body_text": {
        const body = getVisibleValue("bodyText", data, docType);
        if (!body) return null;
        return (
          <div
            key={block.id}
            style={{
              fontFamily: blockFont,
              fontSize: `${block.style.fontSizePt ?? 11}pt`,
              lineHeight: block.style.lineHeight ?? 1.6,
              textAlign: align,
              whiteSpace: "pre-wrap",
              color: text,
              marginTop,
              marginBottom,
            }}
          >
            {body}
          </div>
        );
      }

      case "metadata_table": {
        const rows = block.bindings
          .map((k) => ({
            key: k,
            label: getFieldLabel(k, data, docType),
            val: getVisibleValue(k, data, docType),
          }))
          .filter((r) => r.val);
        if (rows.length === 0) return null;
        return (
          <div
            key={block.id}
            style={{
              fontFamily: blockFont,
              fontSize: "10.5pt",
              textAlign: align,
              color: text,
              marginTop,
              marginBottom,
            }}
          >
            {rows.map((r) => (
              <div key={r.key} style={{ whiteSpace: "pre-wrap", marginBottom: "1.5mm" }}>
                <span style={{ fontWeight: 600 }}>{r.label}: </span>
                <span>{r.val}</span>
              </div>
            ))}
          </div>
        );
      }

      case "date_block": {
        const rows = block.bindings
          .map((k) => ({
            key: k,
            label: getFieldLabel(k, data, docType),
            val: getVisibleValue(k, data, docType),
          }))
          .filter((r) => r.val);
        if (rows.length === 0) return null;

        return (
          <div
            key={block.id}
            style={{
              fontFamily: blockFont,
              textAlign: align,
              fontSize: `${block.style.fontSizePt ?? 11}pt`,
              fontWeight: block.style.fontWeight ?? 600,
              color: text,
              marginTop,
              marginBottom,
            }}
          >
            {rows.map((r) => (
              <div key={r.key}>
                {r.label}: {r.val}
              </div>
            ))}
          </div>
        );
      }

      case "custom_fields": {
        const visibleCustom = data.customFields.filter(
          (f) => f.visible && (f.label.trim() || f.value.trim())
        );
        if (visibleCustom.length === 0) return null;
        return (
          <div
            key={block.id}
            style={{
              fontFamily: blockFont,
              fontSize: "10.5pt",
              textAlign: "left",
              color: text,
              marginTop,
              marginBottom,
            }}
          >
            {visibleCustom.map((f) => (
              <div key={f.id} style={{ marginBottom: "1.5mm" }}>
                {f.label && <span style={{ fontWeight: 600 }}>{f.label}: </span>}
                <span>
                  {data.useBengaliDigits ? toBengaliDigits(f.value) : f.value}
                </span>
              </div>
            ))}
          </div>
        );
      }

      default:
        return null;
    }
  };

  const pageBoxStyle: React.CSSProperties = {
    width: "210mm",
    height: "297mm",
    position: "relative",
    boxSizing: "border-box",
    paddingTop: `${styles.marginTopMm}mm`,
    paddingRight: `${styles.marginRightMm}mm`,
    paddingBottom: `${styles.marginBottomMm}mm`,
    paddingLeft: `${styles.marginLeftMm}mm`,
    fontFamily: baseFont,
    fontSize: `${styles.baseFontSizePt}pt`,
    lineHeight: styles.lineHeight,
    color: text,
    backgroundColor: "#ffffff",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };

  const wrapperStyle: React.CSSProperties =
    scale === 1
      ? {}
      : {
          width: `calc(210mm * ${scale})`,
          height: `calc(297mm * ${scale})`,
          overflow: "hidden",
        };

  const scaledInnerStyle: React.CSSProperties =
    scale === 1
      ? {}
      : {
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        };

  return (
    <div className="cover-pages-root">
      <div style={wrapperStyle}>
        <div style={scaledInnerStyle}>
          <div ref={pageRef} className="a4-paper" style={pageBoxStyle}>
            {renderBorder()}
            <div style={{ position: "relative", zIndex: 1 }}>
              {blocks.map((block) => renderBlock(block))}
            </div>
          </div>
        </div>
      </div>

      {docType === "lab_report" && data.includeLabIndex && (
        <div
          style={{
            ...wrapperStyle,
            marginTop: scale === 1 ? "0" : "12px",
            pageBreakBefore: "always",
          }}
        >
          <div style={scaledInnerStyle}>
            <div className="a4-paper" style={pageBoxStyle}>
              {renderBorder()}
              <div style={{ position: "relative", zIndex: 1 }}>
                <h2
                  style={{
                    textAlign: "center",
                    fontSize: "16pt",
                    fontWeight: 700,
                    color: primary,
                    marginBottom: "6mm",
                    textTransform: "uppercase",
                  }}
                >
                  {isBn ? "সূচিপত্র (Index)" : "Index"}
                </h2>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "10.5pt",
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: bw ? "#f3f4f6" : `${primary}14` }}>
                      <th style={{ border: "1px solid #334155", padding: "2.5mm", width: "12mm" }}>
                        {isBn ? "ক্রম" : "Sl."}
                      </th>
                      <th style={{ border: "1px solid #334155", padding: "2.5mm", textAlign: "left" }}>
                        {isBn ? "এক্সপেরিমেন্টের নাম" : "Name of Experiment"}
                      </th>
                      <th style={{ border: "1px solid #334155", padding: "2.5mm", width: "28mm" }}>
                        {isBn ? "তারিখ" : "Date"}
                      </th>
                      <th style={{ border: "1px solid #334155", padding: "2.5mm", width: "20mm" }}>
                        {isBn ? "পৃষ্ঠা" : "Page"}
                      </th>
                      <th style={{ border: "1px solid #334155", padding: "2.5mm", width: "25mm" }}>
                        {isBn ? "মন্তব্য" : "Remarks"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.labIndexRows.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ border: "1px solid #334155", padding: "2.5mm", textAlign: "center" }}>
                          {data.useBengaliDigits ? toBengaliDigits(row.sl) : row.sl}
                        </td>
                        <td style={{ border: "1px solid #334155", padding: "2.5mm" }}>
                          {row.experimentName}
                        </td>
                        <td style={{ border: "1px solid #334155", padding: "2.5mm", textAlign: "center" }}>
                          {formatCoverDate(row.date, {
                            lang: data.docLanguage,
                            useBengaliDigits: data.useBengaliDigits,
                          })}
                        </td>
                        <td style={{ border: "1px solid #334155", padding: "2.5mm", textAlign: "center" }}>
                          {data.useBengaliDigits ? toBengaliDigits(row.pageNo) : row.pageNo}
                        </td>
                        <td style={{ border: "1px solid #334155", padding: "2.5mm" }}>
                          {row.remarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
