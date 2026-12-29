"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { useI18n } from "@/components/providers/I18nProvider";
import { DOCUMENT_TYPES, type DocumentType } from "@/lib/schemas/cover";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";
import {
  createDefaultCoverData,
  TEMPLATE_PRESETS,
  type TemplateCategoryStyle,
} from "@/lib/templates/presets";

const CATEGORIES: TemplateCategoryStyle[] = [
  "Classic",
  "Modern",
  "Minimal",
  "Academic",
  "Formal",
  "Professional",
  "Creative",
];

function TemplatesGalleryInner() {
  const searchParams = useSearchParams();
  const { lang } = useI18n();
  const isBn = lang === "bn";

  const [docTypeFilter, setDocTypeFilter] = useState<DocumentType | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategoryStyle | "all">("all");
  const [bwOnly, setBwOnly] = useState(false);
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");

  const sampleByType = useMemo(() => {
    const map = {} as Record<DocumentType, ReturnType<typeof createDefaultCoverData>>;
    for (const dt of DOCUMENT_TYPES) {
      map[dt] = createDefaultCoverData(dt, lang);
    }
    return map;
  }, [lang]);

  const filtered = TEMPLATE_PRESETS.filter((tpl) => {
    if (docTypeFilter !== "all" && tpl.docType !== docTypeFilter) return false;
    if (categoryFilter !== "all" && tpl.category !== categoryFilter) return false;
    if (bwOnly && !tpl.isBw) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      tpl.nameEn.toLowerCase().includes(q) ||
      tpl.nameBn.toLowerCase().includes(q) ||
      tpl.descriptionEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {isBn ? "টেমপ্লেট গ্যালারি" : "Template Gallery"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isBn
              ? "সকল টেমপ্লেট বিনামূল্যে ব্যবহারযোগ্য এবং আপনার প্রতিষ্ঠানের অনুযায়ী কাস্টমাইজ করা যায়।"
              : "All templates are free and fully adaptable to any Bangladeshi or international institution."}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isBn ? "টেমপ্লেট খুঁজুন..." : "Search templates..."}
            aria-label="Search templates"
            className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <select
          aria-label="Filter by document type"
          value={docTypeFilter}
          onChange={(e) => setDocTypeFilter(e.target.value as DocumentType | "all")}
          className="h-9 rounded-md border border-border bg-background px-2.5 text-xs font-medium"
        >
          <option value="all">{isBn ? "সকল ধরন" : "All Document Types"}</option>
          {DOCUMENT_TYPES.map((dt) => (
            <option key={dt} value={dt}>
              {isBn ? DOCUMENT_TYPE_CONFIGS[dt].nameBn : DOCUMENT_TYPE_CONFIGS[dt].nameEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by style category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as TemplateCategoryStyle | "all")
          }
          className="h-9 rounded-md border border-border bg-background px-2.5 text-xs font-medium"
        >
          <option value="all">{isBn ? "সকল স্টাইল" : "All Styles"}</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            checked={bwOnly}
            onChange={(e) => setBwOnly(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>{isBn ? "শুধু সাদা-কালো (Ink-saving)" : "B&W Ink-Saving Only"}</span>
        </label>

        <span className="ml-auto text-xs text-muted-foreground">
          {filtered.length} {isBn ? "টি টেমপ্লেট" : "templates"}
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          {isBn
            ? "কোনো টেমপ্লেট পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।"
            : "No templates match your filters."}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="drafting-canvas mb-3 flex justify-center overflow-hidden rounded-md border border-border p-3">
                <div className="shadow-sm ring-1 ring-black/10">
                  <CoverPageRenderer
                    layout={tpl.layout}
                    data={sampleByType[tpl.docType]}
                    scale={0.27}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  {isBn ? tpl.nameBn : tpl.nameEn}
                </h2>
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {tpl.isBw ? "B&W" : tpl.category}
                </span>
              </div>
              <p className="mt-1 flex-1 text-xs text-muted-foreground">
                {isBn ? tpl.descriptionBn : tpl.descriptionEn}
              </p>

              <div className="mt-4 flex gap-2">
                <Link
                  href={`/editor?template=${tpl.id}`}
                  className="inline-flex h-9 flex-1 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  {isBn ? "এটি ব্যবহার করুন" : "Use Template"}
                </Link>
                <Link
                  href={`/templates/${tpl.id}`}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                >
                  {isBn ? "প্রিভিউ" : "Preview"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TemplatesGalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading templates...
        </div>
      }
    >
      <TemplatesGalleryInner />
    </Suspense>
  );
}
