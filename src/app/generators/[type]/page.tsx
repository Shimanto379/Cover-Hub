import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { ALL_DOCUMENT_TYPES } from "@/lib/templates/doc-types";
import { createDefaultCoverData, getPresetsByDocType } from "@/lib/templates/presets";

export function generateStaticParams() {
  return ALL_DOCUMENT_TYPES.map((d) => ({ type: d.slug }));
}

export default async function GeneratorDetailPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const config = ALL_DOCUMENT_TYPES.find((d) => d.slug === type || d.type === type);
  if (!config) notFound();

  const presets = getPresetsByDocType(config.type);
  const sampleData = createDefaultCoverData(config.type, "en");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {config.isAcademic ? "Academic Generator" : "Professional Generator"}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
            {config.nameEn}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{config.descriptionEn}</p>
        </div>
        <Link
          href={`/editor?type=${config.type}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <span>Create Now</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">
            Supported Fields ({config.fields.length})
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Every field can be renamed, hidden, or supplemented with custom fields.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-foreground">
            {config.fields.map((f) => (
              <li key={f.key} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-primary" />
                <span>{f.labelEn}</span>
                {f.optional && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    Optional
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Available Templates ({presets.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {presets.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="mb-3 flex justify-center overflow-hidden rounded-lg border border-border bg-muted/50 p-3">
                  <div className="shadow-sm">
                    <CoverPageRenderer
                      layout={tpl.layout}
                      data={sampleData}
                      scale={0.28}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{tpl.nameEn}</h3>
                  <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium">
                    {tpl.isBw ? "B&W" : tpl.category}
                  </span>
                </div>
                <p className="mt-1 flex-1 text-xs text-muted-foreground">
                  {tpl.descriptionEn}
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/editor?template=${tpl.id}`}
                    className="inline-flex h-8 flex-1 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground hover:opacity-90"
                  >
                    Use Template
                  </Link>
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="inline-flex h-8 items-center justify-center rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
                  >
                    Preview
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
