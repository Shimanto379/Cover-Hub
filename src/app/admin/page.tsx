import React from "react";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Admin Dashboard — Cover Hub",
};

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase is not configured yet. Configure environment variables and run the
          database migrations to use the Admin Dashboard.
        </p>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground">Admin Sign-In Required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please sign in with an administrator account to access this page.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground">403 — Forbidden</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account does not have administrator privileges.
        </p>
      </div>
    );
  }

  const [templatesRes, categoriesRes, reportsRes, logsRes, profilesRes] =
    await Promise.all([
      supabase.from("templates").select("id, name, doc_type, status, is_bw"),
      supabase.from("categories").select("id, slug, name_en, name_bn"),
      supabase.from("reports").select("id, message, status, created_at").limit(20),
      supabase
        .from("audit_logs")
        .select("id, action, target, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("profiles").select("user_id", { count: "exact", head: true }),
    ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
      <p className="mt-1 text-xs text-muted-foreground">
        Server-verified admin view. Private user designs are inaccessible by RLS policy.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Registered Users</p>
          <p className="mt-1 text-2xl font-bold">{profilesRes.count ?? 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">DB Templates</p>
          <p className="mt-1 text-2xl font-bold">{templatesRes.data?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Categories</p>
          <p className="mt-1 text-2xl font-bold">{categoriesRes.data?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Open Reports</p>
          <p className="mt-1 text-2xl font-bold">
            {(reportsRes.data ?? []).filter((r) => r.status === "open").length}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Recent Reports</h2>
          <div className="mt-3 space-y-2 text-xs">
            {(reportsRes.data ?? []).length === 0 ? (
              <p className="text-muted-foreground">No reports yet.</p>
            ) : (
              (reportsRes.data ?? []).map((r) => (
                <div key={r.id} className="rounded border border-border p-2.5">
                  <div className="flex justify-between font-medium">
                    <span>{r.status}</span>
                    <span className="text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{r.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Audit Log</h2>
          <div className="mt-3 space-y-2 text-xs">
            {(logsRes.data ?? []).length === 0 ? (
              <p className="text-muted-foreground">No audit entries yet.</p>
            ) : (
              (logsRes.data ?? []).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded border border-border p-2.5"
                >
                  <span className="font-mono">{log.action}</span>
                  <span className="text-muted-foreground">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
