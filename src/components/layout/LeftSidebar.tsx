"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderOpen,
  HelpCircle,
  Home,
  LayoutGrid,
  Moon,
  Plus,
  Sun,
  User,
} from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

export function LeftSidebar() {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();

  const items = [
    { href: "/", icon: Home, label: t.nav.home },
    { href: "/templates", icon: FolderOpen, label: t.nav.templates },
    { href: "/generators", icon: LayoutGrid, label: lang === "bn" ? "জেনারেটর" : "Generators" },
    { href: "/dashboard", icon: User, label: t.nav.dashboard },
  ];

  return (
    <aside
      aria-label="Sidebar Navigation"
      className="no-print fixed inset-y-0 left-0 z-40 hidden w-16 flex-col items-center justify-between border-r border-border bg-card py-4 md:flex"
    >
      <div className="flex flex-col items-center gap-3">
        <Link
          href="/editor"
          title={lang === "bn" ? "নতুন তৈরি করুন" : "Create New Cover"}
          aria-label={lang === "bn" ? "নতুন তৈরি করুন" : "Create New Cover"}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background shadow-xs transition-opacity hover:opacity-90"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </Link>

        <div className="my-1 h-px w-7 bg-border" />

        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                active
                  ? "bg-muted text-foreground ring-1 ring-border"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={toggleLang}
          title={t.common.language}
          aria-label={t.common.language}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-[11px] font-semibold text-foreground hover:bg-muted"
        >
          {lang === "en" ? "বাং" : "EN"}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={t.common.theme}
          aria-label={t.common.theme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <Link
          href="/help"
          title={t.nav.help}
          aria-label={t.nav.help}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
