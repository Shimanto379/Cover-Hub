import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Help & Guide — Cover Hub",
};

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">How to Use Cover Hub</h1>
      <ol className="mt-6 list-decimal space-y-4 pl-5 text-sm text-muted-foreground">
        <li>
          <strong className="text-foreground">Pick a generator or template:</strong> Choose
          Assignment, Lab Report, Project, Thesis, Internship Report, Application, Cover
          Letter, or Custom from the{" "}
          <Link href="/generators" className="text-primary underline">
            Generators
          </Link>{" "}
          or{" "}
          <Link href="/templates" className="text-primary underline">
            Template Gallery
          </Link>
          .
        </li>
        <li>
          <strong className="text-foreground">Customize content &amp; language:</strong> Edit
          fields, hide unused ones, rename labels, upload your institution logo, and toggle
          between English and Bengali (including optional Bengali digits).
        </li>
        <li>
          <strong className="text-foreground">Adjust design &amp; borders:</strong> Switch
          fonts, margins, borders (none, single, double, decorative), or enable B&amp;W
          ink-saving mode.
        </li>
        <li>
          <strong className="text-foreground">Export A4 PDF or Print:</strong> Click{" "}
          <em>Export PDF</em> for a crisp 210 × 297 mm vector PDF, or use <em>Print</em> as
          an instant browser fallback.
        </li>
      </ol>
    </div>
  );
}
