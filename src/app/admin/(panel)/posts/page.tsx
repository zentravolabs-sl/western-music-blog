import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser, canPublish } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PostRowActions } from "@/components/admin/PostRowActions";
import { Pagination } from "@/components/Pagination";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Posts" };
const STATUSES = ["ALL", "PUBLISHED", "SCHEDULED", "DRAFT", "ARCHIVED"] as const;
const color: Record<string, string> = { PUBLISHED: "bg-emerald-500/15 text-emerald-400", DRAFT: "bg-zinc-500/20 text-zinc-300", SCHEDULED: "bg-violet/20 text-violet-300", ARCHIVED: "bg-amber-500/15 text-amber-400" };

export default async function PostsAdmin({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; category?: string; page?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as never) ? (sp.status as string) : "ALL";
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.PostWhereInput = {
    ...(status !== "ALL" ? { status: status as never } : {}),
    ...(sp.q ? { title: { contains: sp.q, mode: "insensitive" } } : {}),
    ...(sp.category ? { categories: { some: { categoryId: sp.category } } } : {}),
    ...(!canPublish(user.role) ? { authorId: user.id } : {}),
  };
  const [posts, total, cats, counts] = await Promise.all([
    db.post.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * 20, take: 20, select: { id: true, title: true, slug: true, status: true, publishedAt: true, updatedAt: true, viewCount: true, primaryCategory: { select: { name: true } }, author: { select: { name: true } } } }),
    db.post.count({ where }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.post.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const cm = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const all = counts.reduce((a, c) => a + c._count._all, 0);
  const qs = (o: Record<string, string | undefined>) => { const p = new URLSearchParams(Object.entries({ q: sp.q, category: sp.category, ...o }).filter(([, v]) => v) as [string, string][]); return `/admin/posts?${p}`; };
  return (
    <>
      <AdminHeader title="Posts" desc="Write, edit and publish your articles." action={{ href: "/admin/posts/new", label: "+ New post" }} />
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link key={s} href={qs({ status: s === "ALL" ? undefined : s })} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${status === s ? "border-transparent bg-accent-gradient text-white" : "border-steel text-zinc-400 hover:text-white"}`}>
            {s[0] + s.slice(1).toLowerCase()} ({s === "ALL" ? all : cm[s] ?? 0})
          </Link>
        ))}
      </div>
      <form className="mb-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search titles…" className="input max-w-xs" />
        <select name="category" defaultValue={sp.category ?? ""} className="input max-w-[200px]"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        {status !== "ALL" && <input type="hidden" name="status" value={status} />}
        <button className="btn-ghost">Filter</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-steel/70">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-charcoal text-xs uppercase tracking-wider text-zinc-500"><tr><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3">Date</th><th className="p-3">Views</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-steel/60">
            {posts.map((p) => (
              <tr key={p.id} className="hover:bg-coal/60">
                <td className="max-w-xs p-3"><Link href={`/admin/posts/${p.id}`} className="font-semibold text-zinc-100 hover:text-pink">{p.title}</Link><p className="text-xs text-zinc-500">by {p.author?.name ?? "—"}</p></td>
                <td className="p-3 text-zinc-400">{p.primaryCategory?.name ?? "—"}</td>
                <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${color[p.status]}`}>{p.status === "SCHEDULED" && p.publishedAt && p.publishedAt <= new Date() ? "PUBLISHED" : p.status}</span></td>
                <td className="whitespace-nowrap p-3 text-zinc-400">{formatDate(p.publishedAt ?? p.updatedAt)}</td>
                <td className="p-3 text-zinc-400">{p.viewCount.toLocaleString()}</td>
                <td className="p-3"><PostRowActions id={p.id} slug={p.slug} status={p.status} canManage={canPublish(user.role)} /></td>
              </tr>
            ))}
            {posts.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-zinc-500">No posts found. <Link href="/admin/posts/new" className="text-pink underline">Write one</Link>.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / 20))} basePath="/admin/posts" params={{ q: sp.q, category: sp.category, status: status === "ALL" ? undefined : status }} />
    </>
  );
}
