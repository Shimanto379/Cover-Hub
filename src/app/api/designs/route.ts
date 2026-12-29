import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { coverDataSchema, templateLayoutSchema } from "@/lib/schemas/cover";

const importDesignSchema = z.object({
  guestLocalId: z.string().min(1).max(120),
  title: z.string().min(1).max(160),
  templateVersionId: z.string().uuid().optional(),
  layout: templateLayoutSchema,
  data: coverDataSchema,
});

const importBatchSchema = z.object({
  designs: z.array(importDesignSchema).min(1).max(50),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ designs: [], configured: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("designs")
    .select("id, title, data_json, style_json, guest_local_id, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ designs: data ?? [], configured: true });
}

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = importBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Find a fallback published template_version_id if client didn't pass a DB UUID
  const { data: firstVersion } = await supabase
    .from("template_versions")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (!firstVersion?.id) {
    return NextResponse.json(
      { error: "No template versions seeded in database yet." },
      { status: 400 }
    );
  }

  const rows = parsed.data.designs.map((d) => ({
    user_id: user.id,
    template_version_id: d.templateVersionId ?? firstVersion.id,
    title: d.title,
    data_json: d.data,
    style_json: d.layout,
    guest_local_id: d.guestLocalId,
  }));

  // Idempotent upsert keyed on (user_id, guest_local_id)
  const { data: upserted, error } = await supabase
    .from("designs")
    .upsert(rows, { onConflict: "user_id,guest_local_id" })
    .select("id, guest_local_id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    importedIds: (upserted ?? []).map((r) => r.guest_local_id),
  });
}
