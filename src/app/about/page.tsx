import React from "react";
import Link from "next/link";

export const metadata = {
  title: "About Us — Cover Hub",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">About Cover Hub</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Cover Hub is an all-in-one A4 cover page generator built specifically for students,
        researchers, teachers, and professionals in Bangladesh. Because Bangladeshi public
        universities, private universities, National University colleges, and engineering
        institutes each follow slightly different cover page conventions, Cover Hub never
        forces a single rigid layout or claims official university branding.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Instead, every field, label, logo, border, and font can be tailored in English or
        Bengali and exported as a crisp, selectable A4 PDF in under two minutes — even
        without creating an account.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/editor"
          className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Open Editor
        </Link>
        <Link
          href="/generators"
          className="inline-flex h-10 items-center rounded-md border border-border px-5 text-sm font-semibold hover:bg-muted"
        >
          Browse Generators
        </Link>
      </div>
    </div>
  );
}
