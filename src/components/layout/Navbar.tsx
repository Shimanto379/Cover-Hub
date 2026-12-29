"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

export function Navbar() {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/generators", label: lang === "bn" ? "জেনারেটর" : "Generators" },
    { href: "/templates", label: t.nav.templates },
    { href: "/editor", label: t.nav.editor },
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/help", label: t.nav.help },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-sm">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-8"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background"
            >
              C
            </span>
            <span>{t.brand}</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLang}
            aria-label={t.common.language}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{lang === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.common.theme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/login"
            className="hidden h-8 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            {t.nav.login}
          </Link>

          <Link
            href="/editor"
            className="hidden h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 transition-opacity sm:inline-flex"
          >
            {lang === "bn" ? "এডিটর খুলুন" : "Open Editor"}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-foreground hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2 py-1.5 text-muted-foreground hover:bg-muted"
            >
              {t.nav.login}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
