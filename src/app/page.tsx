"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { useI18n } from "@/components/providers/I18nProvider";
import { DOCUMENT_TYPES, type DocumentType } from "@/lib/schemas/cover";
import { ALL_DOCUMENT_TYPES, DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";
import { createDefaultCoverData, TEMPLATE_PRESETS } from "@/lib/templates/presets";

const POPULAR_INSTITUTIONS = [
  { abbr: "DU", name: "University of Dhaka" },
  { abbr: "BUET", name: "Bangladesh University of Engineering & Technology" },
  { abbr: "JU", name: "Jahangirnagar University" },
  { abbr: "JnU", name: "Jagannath University" },
  { abbr: "RU", name: "University of Rajshahi" },
  { abbr: "CU", name: "University of Chittagong" },
  { abbr: "KU", name: "Khulna University" },
  { abbr: "SUST", name: "Shahjalal University of Science & Technology" },
  { abbr: "CUET", name: "Chittagong University of Engineering & Technology" },
  { abbr: "KUET", name: "Khulna University of Engineering & Technology" },
  { abbr: "RUET", name: "Rajshahi University of Engineering & Technology" },
  { abbr: "IUT", name: "Islamic University of Technology" },
  { abbr: "MIST", name: "Military Institute of Science and Technology" },
  { abbr: "BUP", name: "Bangladesh University of Professionals" },
  { abbr: "AUST", name: "Ahsanullah University of Science and Technology" },
  { abbr: "NSU", name: "North South University" },
  { abbr: "BRACU", name: "BRAC University" },
  { abbr: "EWU", name: "East West University" },
  { abbr: "IUB", name: "Independent University, Bangladesh" },
  { abbr: "UIU", name: "United International University" },
  { abbr: "AIUB", name: "American International University-Bangladesh" },
  { abbr: "DIU", name: "Dhaka International University" },
  { abbr: "DIU", name: "Daffodil International University" },
  { abbr: "NU", name: "National University, Bangladesh" },
];

export default function HomePage() {
  const router = useRouter();
  const { lang } = useI18n();
  const isBn = lang === "bn";

  const [quickOpen, setQuickOpen] = useState(false);
  const [quickInstitution, setQuickInstitution] = useState("");
  const [quickTopic, setQuickTopic] = useState("");
  const [quickDocType, setQuickDocType] = useState<DocumentType>("assignment");

  const [searchQuery, setSearchQuery] = useState("");
  const [bdFilterActive, setBdFilterActive] = useState(true);

  const sampleDataByType = useMemo(() => {
    return {
      assignment: createDefaultCoverData("assignment", lang),
      lab_report: createDefaultCoverData("lab_report", lang),
      thesis: createDefaultCoverData("thesis", lang),
    };
  }, [lang]);

  const featuredTemplates = useMemo(
    () =>
      TEMPLATE_PRESETS.filter((t) =>
        [
          "assignment-classic-academic",
          "lab-classic-engineering",
          "thesis-classic-dissertation",
        ].includes(t.id)
      ),
    []
  );

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ type: quickDocType });
    if (quickInstitution.trim()) params.set("institution", quickInstitution.trim());
    if (quickTopic.trim()) params.set("topic", quickTopic.trim());
    router.push(`/editor?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/templates?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/templates");
    }
  };

  return (
    <div className="soft-grid-bg">
      {/* Spacious Centered Hero */}
      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-24">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {isBn ? "কভার হাব" : "Cover Hub"}
        </h1>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">
          {isBn
            ? "মিনিটের মধ্যেই বাংলা ও ইংরেজিতে পেশাদার A4 কভার পেজ তৈরি করুন"
            : "Create professional A4 cover pages in minutes"}
        </p>

        {/* Prominent Smart / Quick Builder Card */}
        <div className="mt-10 w-full max-w-2xl rounded-2xl border border-primary/35 bg-card p-3 shadow-[0_6px_24px_rgb(0,0,0,0.05)] transition-shadow hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:p-4">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5 text-left">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {isBn ? "কভার হাব কুইক বিল্ডার" : "Cover Hub Quick Builder"}
                  </span>
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {isBn ? "দ্রুত" : "Instant"}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-foreground/90">
                  {isBn
                    ? "আপনার বিশ্ববিদ্যালয় ও বিষয় লিখুন, মুহূর্তেই কভার পেজ প্রস্তুত করুন"
                    : "Type your university and topic, get the cover page ready in seconds"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setQuickOpen((v) => !v)}
              className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 sm:w-auto"
            >
              <span>{isBn ? "দ্রুত তৈরি করুন" : "Quick Create"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {quickOpen && (
            <form
              onSubmit={handleQuickCreate}
              className="mt-4 grid gap-2.5 border-t border-border pt-4 text-left sm:grid-cols-12"
            >
              <select
                aria-label="Document type"
                value={quickDocType}
                onChange={(e) => setQuickDocType(e.target.value as DocumentType)}
                className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-medium sm:col-span-3"
              >
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {isBn
                      ? DOCUMENT_TYPE_CONFIGS[dt].nameBn
                      : DOCUMENT_TYPE_CONFIGS[dt].nameEn}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={quickInstitution}
                onChange={(e) => setQuickInstitution(e.target.value)}
                placeholder={
                  isBn ? "প্রতিষ্ঠানের নাম (যেমন: ঢাকা বিশ্ববিদ্যালয়)" : "University / Institution name"
                }
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm sm:col-span-4"
              />
              <input
                type="text"
                value={quickTopic}
                onChange={(e) => setQuickTopic(e.target.value)}
                placeholder={isBn ? "শিরোনাম / বিষয়" : "Assignment or report title"}
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm sm:col-span-3"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90 sm:col-span-2"
              >
                {isBn ? "খুলুন" : "Open"}
              </button>
            </form>
          )}
        </div>

        {/* Divider */}
        <div className="my-6 flex w-full max-w-md items-center gap-4 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          <span>{isBn ? "অথবা নিজেই তৈরি করুন" : "or make it manually"}</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Wide Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex h-13 w-full max-w-2xl items-center gap-2 rounded-2xl border border-border bg-card px-4 shadow-[0_4px_20px_rgb(0,0,0,0.04)]"
        >
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />

          {bdFilterActive && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
              <span>Bangladesh</span>
              <button
                type="button"
                onClick={() => setBdFilterActive(false)}
                aria-label="Remove Bangladesh filter"
                className="hover:opacity-75"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBn
                ? "টেমপ্লেট খুঁজুন (যেমন: Lab Report, Thesis, B&W)..."
                : "Search templates (e.g. Lab Report, Thesis, B&W)..."
            }
            aria-label="Search templates"
            className="h-full flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          <Link
            href="/templates"
            title={isBn ? "সব ফিল্টার" : "All filters"}
            aria-label={isBn ? "সব ফিল্টার" : "All filters"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </Link>
        </form>

        {/* Action Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/editor"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-muted"
          >
            <Plus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{isBn ? "নতুন তৈরি করুন" : "Create New"}</span>
          </Link>
          <Link
            href="/templates"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-foreground px-5 text-sm font-medium text-background shadow-2xs transition-opacity hover:opacity-90"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? "টেমপ্লেট খুঁজুন" : "Browse Templates"}</span>
          </Link>
        </div>

        {/* Popular Bangladeshi Universities & Institutions */}
        <div className="mt-14 w-full">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {isBn
              ? "জনপ্রিয় বাংলাদেশি বিশ্ববিদ্যালয় ও প্রতিষ্ঠানের জন্য দ্রুত শুরু করুন"
              : "Quick-start for Bangladeshi Universities & Institutions"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isBn
              ? "যেকোনো প্রতিষ্ঠানে ক্লিক করে নামসহ এডিটর খুলুন (নিজের লোগো আপলোডযোগ্য)"
              : "Click any institution to pre-fill its name in the editor — upload your own crest anytime"}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {POPULAR_INSTITUTIONS.map((inst) => (
              <Link
                key={inst.name}
                href={`/editor?institution=${encodeURIComponent(inst.name)}`}
                title={inst.name}
                className="group flex flex-col items-center gap-2 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card text-xs font-bold tracking-tight text-foreground shadow-2xs transition-all group-hover:border-primary/50 group-hover:text-primary">
                  {inst.abbr}
                </span>
                <span className="line-clamp-2 text-[11px] leading-snug font-medium text-muted-foreground group-hover:text-foreground">
                  {inst.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Content Sections Below */}
      <div className="border-t border-border bg-background">
        {/* Featured Live Templates */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {isBn ? "জনপ্রিয় A4 টেমপ্লেট" : "Featured A4 Templates"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isBn
                  ? "প্রতিটি টেমপ্লেট বাংলা ও ইংরেজিতে কাস্টমাইজ এবং ভেক্টর PDF হিসেবে ডাউনলোড করা যায়।"
                  : "Every layout is free, customizable in English or Bengali, and exports as a sharp vector A4 PDF."}
              </p>
            </div>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <span>{isBn ? "সব টেমপ্লেট" : `All ${TEMPLATE_PRESETS.length} templates`}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {featuredTemplates.map((tpl) => (
              <Link
                key={tpl.id}
                href={`/editor?template=${tpl.id}`}
                className="group flex flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/25"
              >
                <div className="drafting-canvas mb-4 flex justify-center overflow-hidden rounded-lg border border-border p-3">
                  <div className="shadow-sm ring-1 ring-black/10">
                    <CoverPageRenderer
                      layout={tpl.layout}
                      data={
                        sampleDataByType[
                          tpl.docType as keyof typeof sampleDataByType
                        ] ?? sampleDataByType.assignment
                      }
                      scale={0.26}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary">
                    {isBn ? tpl.nameBn : tpl.nameEn}
                  </span>
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {isBn ? tpl.descriptionBn : tpl.descriptionEn}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 8 Document Generators */}
        <section className="mx-auto max-w-6xl border-t border-border px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {isBn ? "সকল ডকুমেন্ট জেনারেটর" : "All 8 Document Generators"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isBn
                  ? "শিক্ষার্থী, গবেষক ও পেশাজীবীদের জন্য আলাদা ফিল্ড ও কালি-সাশ্রয়ী লেআউট।"
                  : "Dedicated fields for university assignments, lab reports, theses, internships, applications, and cover letters."}
              </p>
            </div>
            <Link
              href="/generators"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <span>{isBn ? "সবগুলো দেখুন" : "Explore generators"}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
            {ALL_DOCUMENT_TYPES.map((cfg) => (
              <Link
                key={cfg.type}
                href={`/editor?type=${cfg.type}`}
                className="group flex flex-col justify-between p-5 transition-colors hover:bg-muted/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-foreground group-hover:text-primary">
                      {isBn ? cfg.nameBn : cfg.nameEn}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {isBn ? cfg.descriptionBn : cfg.descriptionEn}
                  </p>
                </div>
                <span className="mt-3 text-xs font-medium text-muted-foreground">
                  {cfg.fields.length} {isBn ? "টি ফিল্ড" : "fields"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
