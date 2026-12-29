import React from "react";

export const metadata = {
  title: "FAQ — Cover Hub",
};

const FAQS = [
  {
    q: "Do I need an account to create and download a PDF?",
    a: "No. Guests can use all 8 generators and every template, save drafts locally in their browser (IndexedDB), and export A4 PDFs without signing up.",
  },
  {
    q: "Why does Cover Hub not bundle university logos?",
    a: "Institution logos belong to their respective universities and organizations. You can upload your own PNG, JPEG, or WebP logo (up to 2 MB) directly in the editor.",
  },
  {
    q: "Will Bengali conjuncts (যুক্তবর্ণ) render properly in the exported PDF?",
    a: "Yes. Cover Hub uses self-hosted Noto Sans Bengali, Noto Serif Bengali, and Hind Siliguri fonts rendered via headless Chromium rather than screenshot-based PDFs.",
  },
  {
    q: "What happens if I clear my browser data as a guest?",
    a: "Guest drafts are stored in your browser's IndexedDB. Clearing site data removes them. If you create a free account, you can import your guest drafts to the cloud.",
  },
  {
    q: "Are all templates free?",
    a: "Yes, every template on Cover Hub is free, including the black-and-white ink-saving options.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Frequently Asked Questions
      </h1>
      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">{item.q}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
