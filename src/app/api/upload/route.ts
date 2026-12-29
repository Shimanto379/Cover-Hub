import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { detectAllowedImageMime } from "@/lib/security/magic-bytes";
import { checkRateLimit } from "@/lib/security/rate-limit";

const MAX_BYTES = 2 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  const rl = checkRateLimit(`upload:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a moment." },
      { status: 429 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase storage is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 2 MB." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const detectedMime = detectAllowedImageMime(bytes);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Invalid image content. Only PNG, JPEG, and WebP are allowed." },
      { status: 400 }
    );
  }

  const ext =
    detectedMime === "image/png"
      ? "png"
      : detectedMime === "image/jpeg"
        ? "jpg"
        : "webp";
  const storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from("logos")
    .upload(storagePath, bytes, {
      contentType: detectedMime,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const { data: asset, error: dbErr } = await supabase
    .from("assets")
    .insert({
      user_id: user.id,
      storage_path: storagePath,
      mime_type: detectedMime,
      size: file.size,
    })
    .select("id, storage_path, mime_type, size")
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  return NextResponse.json({ asset });
}
