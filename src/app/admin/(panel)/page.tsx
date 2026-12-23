import Link from "next/link";
import { db } from "@/lib/db";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { publicWhere } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const [total, published, drafts, scheduled, cats, views, popular, recent, subs] = await Promise.all([
    db.post.count(),
    db.post.count({ where: publicWhere() }),
    db.post.count({ where: { status: "DRAFT" } }),
    db.post.count({ where: { status: "SCHEDULED", publishedAt: { gt: new Date() } } }),
    db.category.count(),
    db.post.aggregate({ _sum: { viewCount: true } }),
    db.post.findMany({ where: publicWhere(), orderBy: { viewCount: "desc" }, take: 5, select: { id: true, title: true, viewCount: true } }),
    db.post.findMany({ orderBy: { updatedAt: "desc" }, take: 6, select: { id: true, title: true, status: true, updatedAt: true } }),
    db.newsletterSubscriber.count({ where: { active: true } }),
  ]);
  const stats = [
    ["Total posts", total], ["Published", published], ["Drafts", drafts], ["Scheduled", scheduled],
    ["Categories", cats], ["Total views", views._sum.viewCount ?? 0], ["Subscribers", subs],
  ];
  return (
    <>
      <AdminHeader title="Dashboard" desc="A quick look at your magazine." action={{ href: "/admin/posts/new", label: "+ Write a post" }} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([l, v]) => (
          <div key={l} className="card"><p className="text-xs uppercase tracking-wider text-zinc-500">{l}</p><p className="mt-2 bg-accent-gradient bg-clip-text font-serif text-4xl font-black text-transparent">{Number(v).toLocaleString()}</p></div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-serif text-xl font-bold text-white">Popular posts</h2>
          {popular.length === 0 ? <p className="text-sm text-zinc-500">No published posts yet.</p> : (
            <ol className="space-y-3">{popular.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between gap-3 text-sm"><Link href={`/admin/posts/${p.id}`} className="truncate text-zinc-200 hover:text-pink">{i + 1}. {p.title}</Link><span className="shrink-0 text-zinc-500">{p.viewCount.toLocaleString()} views</span></li>
            ))}</ol>
          )}
        </section>
        <section className="card">
          <h2 className="mb-4 font-serif text-xl font-bold text-white">Recently edited</h2>
          <ul className="space-y-3">{recent.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 text-sm"><Link href={`/admin/posts/${p.id}`} className="truncate text-zinc-200 hover:text-pink">{p.title}</Link><span className="shrink-0 text-xs text-zinc-500">{p.status.toLowerCase()} · {formatDate(p.updatedAt)}</span></li>
          ))}</ul>
        </section>
      </div>
    </>
  );
}
