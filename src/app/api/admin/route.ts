import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not configured", status: 503 as const };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Unauthorized", status: 401 as const };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return { error: "Forbidden: admin role required", status: 403 as const };
  }

  return { supabase, user };
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { supabase } = auth;
  const [templatesRes, categoriesRes, reportsRes, logsRes, profilesRes] =
    await Promise.all([
      supabase
        .from("templates")
        .select("id, name, doc_type, status, is_bw, updated_at")
        .order("updated_at", { ascending: false }),
      supabase.from("categories").select("id, slug, name_en, name_bn, sort_order"),
      supabase
        .from("reports")
        .select("id, message, status, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("audit_logs")
        .select("id, actor_id, action, target, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("profiles").select("user_id", { count: "exact", head: true }),
    ]);

  return NextResponse.json({
    templates: templatesRes.data ?? [],
    categories: categoriesRes.data ?? [],
    reports: reportsRes.data ?? [],
    auditLogs: logsRes.data ?? [],
    userCount: profilesRes.count ?? 0,
  });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("set_template_status"),
    templateId: z.string().uuid(),
    status: z.enum(["draft", "published", "archived"]),
  }),
  z.object({
    action: z.literal("set_report_status"),
    reportId: z.string().uuid(),
    status: z.enum(["open", "reviewing", "resolved", "dismissed"]),
  }),
]);

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const parsed = adminActionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid admin action" }, { status: 400 });
  }

  const { supabase, user } = auth;
  const payload = parsed.data;

  if (payload.action === "set_template_status") {
    const { error } = await supabase
      .from("templates")
      .update({ status: payload.status })
      .eq("id", payload.templateId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: `template.status.${payload.status}`,
      target: payload.templateId,
    });
  } else {
    const { error } = await supabase
      .from("reports")
      .update({ status: payload.status })
      .eq("id", payload.reportId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: `report.status.${payload.status}`,
      target: payload.reportId,
    });
  }

  return NextResponse.json({ ok: true });
}
