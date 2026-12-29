"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/I18nProvider";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="no-print border-t border-border bg-background py-6 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{t.brand}</span>
          <span>·</span>
          <span>A4 Cover Page Studio (210 × 297 mm)</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 text-sm">
          <Link href="/generators" className="hover:text-foreground transition-colors">
            Generators
          </Link>
          <Link href="/templates" className="hover:text-foreground transition-colors">
            {t.nav.templates}
          </Link>
          <Link href="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/faq" className="hover:text-foreground transition-colors">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">
            Contact
          </Link>
          <Link href="/privacy" className="hover:text-foreground transition-colors">
            {t.common.privacy}
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            {t.common.terms}
          </Link>
        </div>
      </div>
    </footer>
  );
}
