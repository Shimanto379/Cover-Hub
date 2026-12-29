"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CloudUpload,
  Copy,
  Edit3,
  LogOut,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  deleteGuestDesign,
  listGuestDesigns,
  saveGuestDesign,
  type GuestDesignRecord,
} from "@/lib/storage/guest-db";
import { importGuestDesignsToServer } from "@/lib/storage/import-guest";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { DOCUMENT_TYPE_CONFIGS } from "@/lib/templates/doc-types";

export default function DashboardPage() {
  const [guestDrafts, setGuestDrafts] = useState<GuestDesignRecord[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const loadLocal = async () => {
    const items = await listGuestDesigns().catch(() => []);
    setGuestDrafts(items);
  };

  useEffect(() => {
    void listGuestDesigns()
      .then((items) => setGuestDrafts(items))
      .catch(() => {});
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      void supabase.auth.getUser().then(({ data }) => {
        setUserEmail(data.user?.email ?? null);
      });
    }
  }, []);

  const handleDuplicate = async (rec: GuestDesignRecord) => {
    const copy: GuestDesignRecord = {
      ...rec,
      guestLocalId: crypto.randomUUID(),
      title: `${rec.title} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    await saveGuestDesign(copy);
    await loadLocal();
  };

  const handleDelete = async (id: string) => {
    await deleteGuestDesign(id);
    await loadLocal();
  };

  const handleImportGuest = async () => {
    setImporting(true);
    setStatus(null);
    try {
      const summary = await importGuestDesignsToServer(async (designs) => {
        const res = await fetch("/api/designs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            designs: designs.map((d) => ({
              guestLocalId: d.guestLocalId,
              title: d.title,
              layout: d.layout,
              data: d.data,
            })),
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error ?? "Import failed");
        }
        const json = (await res.json()) as { importedIds: string[] };
        return json.importedIds ?? [];
      });
      setStatus(`Imported ${summary.imported} of ${summary.attempted} local drafts.`);
      await loadLocal();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to import drafts.");
    } finally {
      setImporting(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
      setUserEmail(null);
    }
  };

  const filteredDrafts = guestDrafts.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return d.title.toLowerCase().includes(q) || d.docType.toLowerCase().includes(q);
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {userEmail
              ? `Signed in as ${userEmail}`
              : "Guest mode — drafts are stored locally in your browser."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/editor"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create New Design</span>
          </Link>
          {userEmail ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-md border border-border px-3 text-xs font-medium hover:bg-muted"
            >
              Sign in to Sync
            </Link>
          )}
        </div>
      </div>

      {userEmail && guestDrafts.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs">
          <span>
            You have <strong>{guestDrafts.length}</strong> local guest draft(s). Import
            them safely to your cloud account without duplicates.
          </span>
          <button
            type="button"
            disabled={importing}
            onClick={handleImportGuest}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 font-semibold text-primary-foreground disabled:opacity-60"
          >
            <CloudUpload className="h-3.5 w-3.5" />
            <span>{importing ? "Importing..." : "Import Guest Drafts"}</span>
          </button>
        </div>
      )}

      {status && (
        <p className="mt-4 text-xs font-medium text-primary" role="status">
          {status}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-foreground">
          Saved Drafts ({filteredDrafts.length})
        </h2>
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search drafts..."
            aria-label="Search drafts"
            className="h-8 w-full rounded-md border border-border bg-card pl-8 pr-3 text-xs"
          />
        </div>
      </div>

      {filteredDrafts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No saved drafts yet. Open the{" "}
          <Link href="/editor" className="text-primary underline">
            Editor
          </Link>{" "}
          to create your first cover page.
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDrafts.map((rec) => (
            <div
              key={rec.guestLocalId}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div>
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {DOCUMENT_TYPE_CONFIGS[rec.docType]?.nameEn ?? rec.docType}
                </span>
                <h3 className="mt-2 truncate text-sm font-semibold text-foreground">
                  {rec.title}
                </h3>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Updated {new Date(rec.updatedAt).toLocaleString()}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Link
                  href={`/editor?draft=${rec.guestLocalId}`}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-md bg-primary text-xs font-semibold text-primary-foreground hover:opacity-90"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDuplicate(rec)}
                  aria-label="Duplicate draft"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border hover:bg-muted"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rec.guestLocalId)}
                  aria-label="Delete draft"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-red-600 hover:bg-muted"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
