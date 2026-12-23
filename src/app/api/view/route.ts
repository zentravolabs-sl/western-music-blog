import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { publicWhere } from "@/lib/queries";

const schema = z.object({ slug: z.string().min(1).max(200) });

export async function POST(req: Request) {
  if (!(await rateLimit("view", 60, 60))) return NextResponse.json({ ok: false }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const post = await db.post.findFirst({ where: { AND: [{ slug: parsed.data.slug }, publicWhere()] }, select: { id: true } });
  if (!post) return NextResponse.json({ ok: false }, { status: 404 });
  await db.$transaction([
    db.postView.create({ data: { postId: post.id } }),
    db.post.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } }),
  ]);
  return NextResponse.json({ ok: true });
}
