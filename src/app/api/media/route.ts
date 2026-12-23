import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET(req: Request) {
  if (!(await getUser())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const page = Math.max(1, Number(new URL(req.url).searchParams.get("page")) || 1);
  const items = await db.media.findMany({ orderBy: { createdAt: "desc" }, take: 24, skip: (page - 1) * 24, select: { id: true, url: true, alt: true } });
  return NextResponse.json({ items });
}
