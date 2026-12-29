import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CoverPageRenderer } from "@/components/renderer/CoverPageRenderer";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";
import { createDefaultCoverData, TEMPLATE_PRESETS } from "@/lib/templates/presets";

export function generateStaticParams() {
  return TEMPLATE_PRESETS.map((t) => ({ id: t.id }));
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tpl = TEMPLATE_PRESETS.find((t) => t.id === id);
  if (!tpl) notFound();

  const docCfg = DOCUMENT_TYPE_CONFIGS[tpl.docType];
  const sampleData = createDefaultCoverData(tpl.docType, "en");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/templates"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Template Gallery</span>
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {docCfg.nameEn}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-foreground">{tpl.nameEn}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{tpl.descriptionEn}</p>

          <dl className="mt-6 space-y-2 rounded-xl border border-border bg-card p-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="font-medium">{tpl.category}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Page Size</dt>
              <dd className="font-medium">A4 (210 × 297 mm)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Print Mode</dt>
              <dd className="font-medium">{tpl.isBw ? "B&W Ink-Saving" : "Color / Printable"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Price</dt>
              <dd className="font-medium text-emerald-600">Free</dd>
            </div>
          </dl>

          <Link
            href={`/editor?template=${tpl.id}`}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <span>Customize in Editor</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex justify-center rounded-xl border border-border bg-muted/60 p-6 lg:col-span-7">
          <div className="shadow-xl ring-1 ring-black/10">
            <CoverPageRenderer layout={tpl.layout} data={sampleData} scale={0.55} />
          </div>
        </div>
      </div>
    </div>
  );
}
