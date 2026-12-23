import Link from "next/link";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { PostCard } from "@/components/PostCard";
import { Pagination } from "@/components/Pagination";
import { SmartImage } from "@/components/SmartImage";
import type { PostCardData } from "@/lib/queries";

export type Chip = { label: string; href: string; active?: boolean };

export function Chips({ chips }: { chips: Chip[] }) {
  if (!chips.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <li key={c.href + c.label}>
          <Link href={c.href} className={`inline-block rounded-full border px-4 py-1.5 text-sm transition ${c.active ? "border-transparent bg-accent-gradient text-white" : "border-steel text-zinc-300 hover:border-pink hover:text-white"}`}>
            {c.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ListingPage({
  title, kicker, description, image, crumbs, posts, total, page, pages, basePath, params, subcategories, filters, sorts, empty, children,
}: {
  title: string; kicker?: string; description?: string | null; image?: string | null; crumbs: Crumb[];
  posts: PostCardData[]; total: number; page: number; pages: number; basePath: string; params?: Record<string, string | undefined>;
  subcategories?: Chip[]; filters?: Chip[]; sorts?: Chip[]; empty?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-white/[0.08]">
        {image && <><SmartImage src={image} alt="" priority sizes="100vw" className="-z-20 opacity-25" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/50" /></>}
        {!image && <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(163,53,245,.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,22,139,.12),transparent_50%)]" />}
        <div className="container-x py-10 sm:py-14">
          <Breadcrumbs items={crumbs} />
          {kicker && <p className="kicker mt-5">{kicker}</p>}
          <h1 className="mt-2 font-serif text-3xl font-bold text-ivory sm:text-5xl">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-base text-mist sm:text-lg">{description}</p>}
          <p className="mt-3 text-xs uppercase tracking-wider text-zinc-500">{total} {total === 1 ? "story" : "stories"}</p>
          {subcategories && subcategories.length > 0 && <div className="mt-5"><Chips chips={subcategories} /></div>}
        </div>
      </section>
      <div className="container-x py-10">
        {(filters?.length || sorts?.length) ? (
          <div className="mb-10 flex flex-col gap-4 border-b border-steel/60 pb-6 lg:flex-row lg:items-center lg:justify-between">
            {filters && <Chips chips={filters} />}
            {sorts && <Chips chips={sorts} />}
          </div>
        ) : null}
        {children}
        {posts.length === 0 ? (
          empty ?? (
            <div className="rounded-2xl border border-dashed border-steel py-20 text-center">
              <p className="font-serif text-2xl text-white">No stories here yet</p>
              <p className="mt-2 text-zinc-500">Check back soon, or <Link href="/posts" className="text-pink underline">browse all stories</Link>.</p>
            </div>
          )
        ) : (
          <>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => <PostCard key={p.id} post={p} priority={i < 3} />)}
            </div>
            <Pagination page={page} pages={pages} basePath={basePath} params={params} />
          </>
        )}
      </div>
    </>
  );
}

export const pageNum = (v: string | undefined) => Math.max(1, Math.min(1000, parseInt(v || "1", 10) || 1));
