"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Printer,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { useI18n } from "@/components/providers/I18nProvider";
import {
  BORDER_STYLES,
  DOCUMENT_TYPES,
  FONT_FAMILIES,
  LOGO_POSITIONS,
  type DocumentType,
  type FontFamilyKey,
} from "@/lib/schemas/cover";
import { useEditorStore } from "@/lib/store/editor-store";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";
import {
  getPresetById,
  getPresetsByDocType,
  TEMPLATE_PRESETS,
} from "@/lib/templates/presets";
import { getGuestDesign, saveGuestDesign } from "@/lib/storage/guest-db";

const FONT_LABELS: Record<FontFamilyKey, string> = {
  inter: "Inter (Modern Sans)",
  tinos: "Tinos (Times Serif)",
  noto_sans_bengali: "Noto Sans Bengali",
  noto_serif_bengali: "Noto Serif Bengali",
  hind_siliguri: "Hind Siliguri",
};

async function compressLogoFile(file: File): Promise<string> {
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Only PNG, JPEG, or WebP images are allowed (no SVG).");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Logo file must be 2 MB or smaller.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 512;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === "image/png" ? "image/png" : "image/webp";
        resolve(canvas.toDataURL(outType, 0.9));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function EditorWorkspace() {
  const searchParams = useSearchParams();
  const { lang } = useI18n();
  const isBnUi = lang === "bn";

  const {
    templateId,
    layout,
    data,
    title,
    guestLocalId,
    zoom,
    past,
    future,
    lastSavedAt,
    initFromPreset,
    switchTemplate,
    loadSnapshot,
    setTitle,
    setZoom,
    updateField,
    setFieldLabel,
    toggleFieldHidden,
    setDocLanguage,
    setUseBengaliDigits,
    setLogoDataUrl,
    updateStyles,
    moveBlock,
    toggleBlockVisible,
    addCustomField,
    updateCustomField,
    removeCustomField,
    setIncludeLabIndex,
    addLabIndexRow,
    updateLabIndexRow,
    removeLabIndexRow,
    autoFitPage,
    undo,
    redo,
    resetDesign,
    duplicateAsNew,
    markSaved,
  } = useEditorStore();

  const [leftTab, setLeftTab] = useState<"content" | "design" | "templates">("content");
  const [mobileTab, setMobileTab] = useState<"form" | "design" | "preview">("form");
  const [isExporting, setIsExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );
  const [hasOverflow, setHasOverflow] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  // Initialize from query parameters (?template=... | ?type=... | ?draft=...)
  useEffect(() => {
    const draftId = searchParams.get("draft");
    const tplId = searchParams.get("template");
    const docTypeParam = searchParams.get("type") as DocumentType | null;
    const institutionParam = searchParams.get("institution");
    const topicParam = searchParams.get("topic");

    if (draftId) {
      void getGuestDesign(draftId).then((rec) => {
        if (rec) {
          loadSnapshot({
            templateId: rec.templateId,
            layout: rec.layout,
            data: rec.data,
            title: rec.title,
            guestLocalId: rec.guestLocalId,
          });
        }
      });
      return;
    }

    if (tplId) {
      const preset = getPresetById(tplId);
      initFromPreset(preset.id, lang);
      if (institutionParam) updateField("institution", institutionParam);
      if (topicParam) updateField("topic", topicParam);
      return;
    }

    if (docTypeParam && DOCUMENT_TYPES.includes(docTypeParam)) {
      const presets = getPresetsByDocType(docTypeParam);
      if (presets[0]) {
        initFromPreset(presets[0].id, lang);
        if (institutionParam) updateField("institution", institutionParam);
        if (topicParam) updateField("topic", topicParam);
      }
      return;
    }

    if (institutionParam) updateField("institution", institutionParam);
    if (topicParam) updateField("topic", topicParam);
    // Only run on mount / query change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Autosave to IndexedDB for guests
  useEffect(() => {
    const timer = setTimeout(() => {
      const now = new Date().toISOString();
      void saveGuestDesign({
        guestLocalId,
        templateId,
        docType: layout.docType,
        title: title.trim() || "Untitled Cover",
        layout,
        data,
        updatedAt: now,
      })
        .then(() => markSaved(now))
        .catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [guestLocalId, templateId, title, layout, data, markSaved]);

  // Detect A4 page overflow
  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const check = () => {
      setHasOverflow(el.scrollHeight > el.clientHeight + 4);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout, data]);

  const docConfig = DOCUMENT_TYPE_CONFIGS[layout.docType];
  const availableTemplates = TEMPLATE_PRESETS.filter(
    (t) => t.docType === layout.docType
  );

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    try {
      const dataUrl = await compressLogoFile(file);
      setLogoDataUrl(dataUrl);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to upload logo.",
      });
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    setStatusMsg(null);
    try {
      const rawName =
        data.fields.topic || data.fields.experimentName || title || layout.docType;
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          layout,
          data,
          fileName: rawName.slice(0, 60),
        }),
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
          fallback?: string;
        };
        if (errJson.fallback === "print") {
          setStatusMsg({
            type: "error",
            text:
              errJson.error ??
              "Server PDF unavailable; opening browser Print dialog instead.",
          });
          window.print();
          return;
        }
        throw new Error(errJson.error ?? "PDF export failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const cleanBase = rawName
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
      a.download = `${cleanBase || "cover-page"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setStatusMsg({
        type: "success",
        text: isBnUi ? "PDF সফলভাবে ডাউনলোড হয়েছে।" : "PDF exported successfully.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "PDF export failed. Try using the Print button.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const renderContentPanel = () => (
    <div className="space-y-5">
      {/* Document Type & Language */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="doc-type-select"
            className="block text-xs font-medium text-muted-foreground"
          >
            {isBnUi ? "ডকুমেন্টের ধরন" : "Document Type"}
          </label>
          <select
            id="doc-type-select"
            value={layout.docType}
            onChange={(e) => {
              const nextType = e.target.value as DocumentType;
              const first = getPresetsByDocType(nextType)[0];
              if (first) initFromPreset(first.id, data.docLanguage);
            }}
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm text-foreground"
          >
            {DOCUMENT_TYPES.map((dt) => (
              <option key={dt} value={dt}>
                {isBnUi
                  ? DOCUMENT_TYPE_CONFIGS[dt].nameBn
                  : DOCUMENT_TYPE_CONFIGS[dt].nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="doc-lang-select"
            className="block text-xs font-medium text-muted-foreground"
          >
            {isBnUi ? "ডকুমেন্টের ভাষা" : "Document Language"}
          </label>
          <select
            id="doc-lang-select"
            value={data.docLanguage}
            onChange={(e) => setDocLanguage(e.target.value as "en" | "bn")}
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm text-foreground"
          >
            <option value="en">English</option>
            <option value="bn">বাংলা (Bengali)</option>
          </select>
        </div>

        <label className="col-span-full flex items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            checked={data.useBengaliDigits}
            onChange={(e) => setUseBengaliDigits(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span>
            {isBnUi
              ? "বাংলা সংখ্যা ও তারিখ ব্যবহার করুন (০-৯)"
              : "Use Bengali digits & date format (০-৯)"}
          </span>
        </label>
      </div>

      {/* Design Title */}
      <div>
        <label
          htmlFor="design-title"
          className="block text-xs font-medium text-muted-foreground"
        >
          {isBnUi ? "ড্রাফটের নাম" : "Draft Title"}
        </label>
        <input
          id="design-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
        />
      </div>

      {/* Logo Upload */}
      <div className="rounded-lg border border-border bg-background p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">
            {isBnUi ? "প্রতিষ্ঠানের লোগো" : "Institution Logo"}
          </span>
          {data.logoDataUrl && (
            <button
              type="button"
              onClick={() => setLogoDataUrl("")}
              className="text-xs text-red-600 hover:underline"
            >
              {isBnUi ? "সরান" : "Remove"}
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {isBnUi
            ? "PNG, JPEG বা WebP (সর্বোচ্চ ২ মেগাবাইট)।"
            : "PNG, JPEG, or WebP (max 2 MB). Upload your own institution logo."}
        </p>
        <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBnUi ? "লোগো আপলোড করুন" : "Upload Logo"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleLogoUpload}
            className="sr-only"
          />
        </label>
      </div>

      {/* Dynamic Document Fields */}
      <div className="space-y-3">
        {docConfig.fields.map((field) => {
          const isHidden = data.hiddenFields.includes(field.key);
          const customLabel = data.fieldLabels[field.key];
          const displayLabel =
            customLabel ?? (isBnUi ? field.labelBn : field.labelEn);

          return (
            <div
              key={field.key}
              className={`rounded-md border border-border p-2.5 ${
                isHidden ? "opacity-55 bg-muted/40" : "bg-card"
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Rename ${field.labelEn} label`}
                  value={displayLabel}
                  onChange={(e) => setFieldLabel(field.key, e.target.value)}
                  className="w-full bg-transparent text-xs font-medium text-foreground focus:outline-none focus:underline"
                />
                <button
                  type="button"
                  onClick={() => toggleFieldHidden(field.key)}
                  title={isHidden ? "Show field" : "Hide field"}
                  aria-label={isHidden ? `Show ${field.labelEn}` : `Hide ${field.labelEn}`}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {isHidden ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {field.type === "textarea" ? (
                <textarea
                  rows={3}
                  disabled={isHidden}
                  value={data.fields[field.key] ?? ""}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={
                    data.docLanguage === "bn"
                      ? field.placeholderBn
                      : field.placeholderEn
                  }
                  className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-sm text-foreground disabled:cursor-not-allowed"
                />
              ) : (
                <input
                  type={field.type}
                  disabled={isHidden}
                  value={data.fields[field.key] ?? ""}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder={
                    data.docLanguage === "bn"
                      ? field.placeholderBn
                      : field.placeholderEn
                  }
                  className="h-9 w-full rounded border border-border bg-background px-2.5 text-sm text-foreground disabled:cursor-not-allowed"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Custom Fields */}
      <div className="rounded-lg border border-border bg-background p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">
            {isBnUi ? "কাস্টম ফিল্ড" : "Custom Fields"}
          </span>
          <button
            type="button"
            onClick={addCustomField}
            className="inline-flex items-center gap-1 rounded bg-primary px-2 py-1 text-xs font-medium text-primary-foreground"
          >
            <Plus className="h-3 w-3" />
            <span>{isBnUi ? "যোগ করুন" : "Add Field"}</span>
          </button>
        </div>

        <div className="mt-2 space-y-2">
          {data.customFields.map((cf) => (
            <div key={cf.id} className="flex items-center gap-2">
              <input
                type="text"
                value={cf.label}
                onChange={(e) => updateCustomField(cf.id, { label: e.target.value })}
                placeholder="Label"
                className="h-8 w-1/3 rounded border border-border bg-card px-2 text-xs"
              />
              <input
                type="text"
                value={cf.value}
                onChange={(e) => updateCustomField(cf.id, { value: e.target.value })}
                placeholder="Value"
                className="h-8 flex-1 rounded border border-border bg-card px-2 text-xs"
              />
              <button
                type="button"
                onClick={() => removeCustomField(cf.id)}
                aria-label="Remove custom field"
                className="rounded p-1 text-red-600 hover:bg-muted"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Lab Report Index Page */}
      {layout.docType === "lab_report" && (
        <div className="rounded-lg border border-border bg-background p-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <input
              type="checkbox"
              checked={data.includeLabIndex}
              onChange={(e) => setIncludeLabIndex(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>
              {isBnUi
                ? "ল্যাব রিপোর্ট সূচিপত্র (পৃষ্ঠা ২) যুক্ত করুন"
                : "Include Lab Report Index Page (Page 2)"}
            </span>
          </label>

          {data.includeLabIndex && (
            <div className="mt-3 space-y-2">
              {data.labIndexRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    value={row.sl}
                    onChange={(e) => updateLabIndexRow(idx, { sl: e.target.value })}
                    placeholder="Sl"
                    className="col-span-2 h-8 rounded border border-border bg-card px-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={row.experimentName}
                    onChange={(e) =>
                      updateLabIndexRow(idx, { experimentName: e.target.value })
                    }
                    placeholder="Experiment Name"
                    className="col-span-5 h-8 rounded border border-border bg-card px-1.5 text-xs"
                  />
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => updateLabIndexRow(idx, { date: e.target.value })}
                    className="col-span-3 h-8 rounded border border-border bg-card px-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeLabIndexRow(idx)}
                    aria-label="Remove index row"
                    className="col-span-2 flex items-center justify-center rounded border border-border text-red-600 hover:bg-muted"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addLabIndexRow}
                className="inline-flex items-center gap-1 rounded border border-border bg-card px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                <Plus className="h-3 w-3" />
                <span>{isBnUi ? "সারি যোগ করুন" : "Add Experiment Row"}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderDesignPanel = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-2">
        <div className="col-span-full">
          <label
            htmlFor="font-family-select"
            className="block text-xs font-medium text-muted-foreground"
          >
            {isBnUi ? "ফন্ট পরিবার" : "Font Family"}
          </label>
          <select
            id="font-family-select"
            value={layout.styles.fontFamily}
            onChange={(e) =>
              updateStyles({ fontFamily: e.target.value as FontFamilyKey })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f}>
                {FONT_LABELS[f]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "ফন্ট সাইজ (pt)" : "Base Font Size (pt)"}
          </label>
          <input
            type="number"
            min={9}
            max={16}
            step={0.5}
            value={layout.styles.baseFontSizePt}
            onChange={(e) =>
              updateStyles({ baseFontSizePt: Number(e.target.value) || 11 })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "লাইন স্পেসিং" : "Line Spacing"}
          </label>
          <input
            type="number"
            min={1.1}
            max={2.2}
            step={0.05}
            value={layout.styles.lineHeight}
            onChange={(e) =>
              updateStyles({ lineHeight: Number(e.target.value) || 1.45 })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "উপরের মার্জিন (mm)" : "Top/Bottom Margin (mm)"}
          </label>
          <input
            type="number"
            min={10}
            max={40}
            value={layout.styles.marginTopMm}
            onChange={(e) => {
              const v = Math.min(40, Math.max(10, Number(e.target.value) || 18));
              updateStyles({ marginTopMm: v, marginBottomMm: v });
            }}
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "পাশের মার্জিন (mm)" : "Left/Right Margin (mm)"}
          </label>
          <input
            type="number"
            min={10}
            max={40}
            value={layout.styles.marginLeftMm}
            onChange={(e) => {
              const v = Math.min(40, Math.max(10, Number(e.target.value) || 18));
              updateStyles({ marginLeftMm: v, marginRightMm: v });
            }}
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
          />
        </div>
      </div>

      {/* Colors & B&W Mode */}
      <div className="space-y-3 rounded-lg border border-border bg-background p-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <input
            type="checkbox"
            checked={layout.styles.bwMode}
            onChange={(e) => updateStyles({ bwMode: e.target.checked })}
            className="h-4 w-4 accent-primary"
          />
          <span>
            {isBnUi
              ? "কালি-সাশ্রয়ী সাদা-কালো মোড (B&W)"
              : "Black & White Ink-Saving Mode"}
          </span>
        </label>

        {!layout.styles.bwMode && (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-muted-foreground">Primary</label>
              <input
                type="color"
                value={layout.styles.primaryColor}
                onChange={(e) => updateStyles({ primaryColor: e.target.value })}
                className="mt-1 h-8 w-full cursor-pointer rounded border border-border"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground">Accent</label>
              <input
                type="color"
                value={layout.styles.accentColor}
                onChange={(e) => updateStyles({ accentColor: e.target.value })}
                className="mt-1 h-8 w-full cursor-pointer rounded border border-border"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground">Border</label>
              <input
                type="color"
                value={layout.styles.borderColor}
                onChange={(e) => updateStyles({ borderColor: e.target.value })}
                className="mt-1 h-8 w-full cursor-pointer rounded border border-border"
              />
            </div>
          </div>
        )}
      </div>

      {/* Border & Logo */}
      <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-background p-3">
        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "বর্ডার স্টাইল" : "Border Style"}
          </label>
          <select
            value={layout.styles.borderStyle}
            onChange={(e) =>
              updateStyles({
                borderStyle: e.target.value as (typeof BORDER_STYLES)[number],
              })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
          >
            {BORDER_STYLES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "বর্ডার পুরুত্ব (px)" : "Border Width (px)"}
          </label>
          <input
            type="number"
            min={1}
            max={8}
            value={layout.styles.borderWidthPx}
            onChange={(e) =>
              updateStyles({ borderWidthPx: Number(e.target.value) || 2 })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "লোগোর অবস্থান" : "Logo Position"}
          </label>
          <select
            value={layout.styles.logoPosition}
            onChange={(e) =>
              updateStyles({
                logoPosition: e.target.value as (typeof LOGO_POSITIONS)[number],
              })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
          >
            {LOGO_POSITIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground">
            {isBnUi ? "লোগো সাইজ (mm)" : "Logo Size (mm)"}
          </label>
          <input
            type="number"
            min={12}
            max={50}
            value={layout.styles.logoSizeMm}
            onChange={(e) =>
              updateStyles({ logoSizeMm: Number(e.target.value) || 24 })
            }
            className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
          />
        </div>
      </div>

      {/* Block Order */}
      <div className="rounded-lg border border-border bg-background p-3">
        <p className="mb-2 text-xs font-semibold text-foreground">
          {isBnUi ? "ব্লকের ক্রম" : "Section / Block Order"}
        </p>
        <div className="space-y-1.5">
          {layout.blocks.map((block, idx) => (
            <div
              key={block.id}
              className="flex items-center justify-between rounded border border-border bg-card px-2.5 py-1.5 text-xs"
            >
              <span className="font-medium capitalize">
                {block.type.replaceAll("_", " ")}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveBlock(idx, idx - 1)}
                  disabled={idx === 0}
                  aria-label="Move block up"
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBlock(idx, idx + 1)}
                  disabled={idx === layout.blocks.length - 1}
                  aria-label="Move block down"
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleBlockVisible(block.id)}
                  aria-label="Toggle block visibility"
                  className="rounded p-1 hover:bg-muted"
                >
                  {block.visible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTemplatesPanel = () => (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        {isBnUi
          ? "টেমপ্লেট পরিবর্তন করলে আপনার লেখা তথ্য অক্ষুণ্ণ থাকবে।"
          : "Switching templates keeps all your entered text and logo."}
      </p>
      <div className="grid grid-cols-1 gap-2.5">
        {availableTemplates.map((tpl) => {
          const active = tpl.id === templateId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => switchTemplate(tpl.id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                active
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-muted/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {isBnUi ? tpl.nameBn : tpl.nameEn}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {tpl.isBw ? "B&W" : tpl.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {isBnUi ? tpl.descriptionBn : tpl.descriptionEn}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1600px] px-3 py-3 sm:px-5">
      {/* Compact studio status bar */}
      <div className="no-print mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
        <span>
          {isBnUi
            ? "গেস্ট ডিজাইন আপনার ব্রাউজারে সংরক্ষিত থাকে। ব্রাউজার ডেটা মুছে ফেললে সেগুলো মুছে যাবে।"
            : "Guest drafts autosave locally in IndexedDB. Clearing browser data removes them."}
        </span>
        {lastSavedAt && (
          <span className="font-medium text-foreground">
            {isBnUi ? "সংরক্ষিত" : "Saved locally"}
          </span>
        )}
      </div>

      {/* Mobile Tabs */}
      <div className="no-print mb-3 grid grid-cols-3 gap-1 rounded-md border border-border bg-muted p-1 lg:hidden">
        {(["form", "design", "preview"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`rounded py-1.5 text-xs font-medium capitalize transition-colors ${
              mobileTab === tab
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Inspector Panel */}
        <aside
          className={`no-print lg:col-span-5 xl:col-span-4 ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="rounded-lg border border-border bg-card">
            <div className="hidden grid-cols-3 border-b border-border bg-muted/40 p-1 lg:grid">
              {(["content", "design", "templates"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLeftTab(tab)}
                  className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                    leftTab === tab
                      ? "bg-card text-foreground shadow-xs ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="max-h-[calc(100vh-11.5rem)] overflow-y-auto p-3.5">
              <div className="lg:hidden">
                {mobileTab === "form" && renderContentPanel()}
                {mobileTab === "design" && renderDesignPanel()}
              </div>
              <div className="hidden lg:block">
                {leftTab === "content" && renderContentPanel()}
                {leftTab === "design" && renderDesignPanel()}
                {leftTab === "templates" && renderTemplatesPanel()}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel: Studio Toolbar + Drafting Canvas */}
        <section
          className={`lg:col-span-7 xl:col-span-8 ${
            mobileTab !== "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Toolbar */}
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={undo}
                disabled={past.length === 0}
                aria-label="Undo"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={future.length === 0}
                aria-label="Redo"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <div className="mx-1 h-4 w-px bg-border" />
              <button
                type="button"
                onClick={() => setZoom(zoom - 0.1)}
                aria-label="Zoom out"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[2.75rem] text-center text-xs font-medium tabular-nums text-muted-foreground">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom(zoom + 0.1)}
                aria-label="Zoom in"
                className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <div className="mx-1 h-4 w-px bg-border" />
              <button
                type="button"
                onClick={resetDesign}
                title="Reset"
                aria-label="Reset design"
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={duplicateAsNew}
                title="Duplicate"
                aria-label="Duplicate design"
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Duplicate</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                <Printer className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{isBnUi ? "প্রিন্ট" : "Print"}</span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportPdf}
                className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
              >
                {isExporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>{isBnUi ? "PDF ডাউনলোড" : "Export PDF"}</span>
              </button>
            </div>
          </div>

          {statusMsg && (
            <div
              role="status"
              className={`no-print mb-3 rounded-md border px-3 py-2 text-xs ${
                statusMsg.type === "error"
                  ? "border-red-300 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-200"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {hasOverflow && (
            <div
              role="alert"
              className="no-print mb-3 flex items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {isBnUi
                    ? "কনটেন্ট A4 পৃষ্ঠার বাইরে চলে গেছে। ফন্ট বা মার্জিন কমাতে Auto-fit চাপুন।"
                    : "Content overflows the A4 page. Click Auto-fit to tighten spacing and font size."}
                </span>
              </div>
              <button
                type="button"
                onClick={autoFitPage}
                className="shrink-0 rounded bg-amber-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-800"
              >
                Auto-fit
              </button>
            </div>
          )}

          {/* A4 Preview Drafting Canvas */}
          <div className="drafting-canvas flex justify-center overflow-auto rounded-lg border border-border p-5 sm:p-8">
            <div className="shadow-[0_12px_40px_rgb(0,0,0,0.12)] ring-1 ring-black/10">
              <CoverPageRenderer
                layout={layout}
                data={data}
                scale={zoom}
                pageRef={pageRef}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
