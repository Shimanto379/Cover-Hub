"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Search } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { ALL_DOCUMENT_TYPES } from "@/lib/templates/doc-types";
import { getPresetsByDocType } from "@/lib/templates/presets";

export default function GeneratorsPage() {
  const { lang } = useI18n();
  const isBn = lang === "bn";
  const [query, setQuery] = useState("");

  const filtered = ALL_DOCUMENT_TYPES.filter((cfg) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      cfg.nameEn.toLowerCase().includes(q) ||
      cfg.nameBn.toLowerCase().includes(q) ||
      cfg.descriptionEn.toLowerCase().includes(q) ||
      cfg.descriptionBn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {isBn ? "সকল কভার পেজ জেনারেটর" : "All Cover Page Generators"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isBn
              ? "বাংলাদেশের শিক্ষা ও পেশাদার মানদণ্ড অনুযায়ী ৮টি বিশেষায়িত জেনারেটর।"
              : "8 specialized generators tailored for Bangladeshi academic and professional standards."}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isBn ? "জেনারেটর খুঁজুন..." : "Search generators..."}
            aria-label="Search generators"
            className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((cfg) => {
          const count = getPresetsByDocType(cfg.type).length;
          return (
            <div
              key={cfg.type}
              className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground/25"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {cfg.isAcademic ? (
                      <BookOpen className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {count} {isBn ? "টি টেমপ্লেট" : "templates"}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-foreground">
                  {isBn ? cfg.nameBn : cfg.nameEn}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {isBn ? cfg.descriptionBn : cfg.descriptionEn}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2">
                <Link
                  href={`/editor?type=${cfg.type}`}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  <span>{isBn ? "তৈরি করুন" : "Open Editor"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/generators/${cfg.slug}`}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
                >
                  {isBn ? "বিস্তারিত" : "Details"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
