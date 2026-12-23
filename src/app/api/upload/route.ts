import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { ALLOWED, detectMime, MAX_BYTES, storeImage } from "@/lib/storage";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await rateLimit("upload", 40, 60))) return NextResponse.json({ error: "Too many uploads" }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be under 5 MB" }, { status: 413 });
  if (!ALLOWED[file.type]) return NextResponse.json({ error: "Only JPG, PNG, WebP or GIF images are allowed" }, { status: 415 });
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = detectMime(buf);
  if (!mime || !ALLOWED[mime]) return NextResponse.json({ error: "File content is not a valid image" }, { status: 415 });
  try {
    const stored = await storeImage(buf, mime);
    const alt = String(form?.get("alt") || "").slice(0, 200) || null;
    const media = await db.media.create({ data: { ...stored, alt, mimeType: mime, uploadedById: user.id } });
    return NextResponse.json({ id: media.id, url: media.url, alt: media.alt });
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ error: "Upload failed. Check storage configuration." }, { status: 500 });
  }
}
