import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function GET() {
  const user = await getUser();
  if (!user || user.role === "AUTHOR") return new Response("Forbidden", { status: 403 });
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  const csv = "email,subscribed_at,active\n" + subs.map((s) => `${s.email.replace(/[",\n]/g, "")},${s.createdAt.toISOString()},${s.active}`).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="subscribers.csv"' } });
}
