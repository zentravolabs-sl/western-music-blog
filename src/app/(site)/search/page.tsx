import type { Metadata } from "next";
import Link from "next/link";
import { ListingPage, pageNum } from "@/components/site/ListingPage";
import { categoryFilter, descendantIds, getCategoryTree, listPosts, searchWhere } from "@/lib/queries";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";
type SP = Promise<{ q?: string; page?: string; sort?: string; category?: string }>;

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 100);
  const page = pageNum(sp.page);
  const sort = sp.sort === "popular" ? "popular" : "latest";
  const tree = await getCategoryTree();
  const active = sp.category ? tree.all.find((c) => c.slug === sp.category) : undefined;

  const url = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ q, ...o }).filter(([, v]) => v) as [string, string][]);
    return `/search?${p}`;
  };

  let result = { posts: [] as Awaited<ReturnType<typeof listPosts>>["posts"], total: 0, pages: 1 };
  if (q) {
    const and = [searchWhere(q), ...(active ? [categoryFilter(await descendantIds(active.id))] : [])];
    result = await listPosts({ where: { AND: and }, sort, page });
  }

  return (
    <ListingPage
      title={q ? `Results for “${q}”` : "Search"} kicker="Search" crumbs={[{ name: "Search" }]}
      posts={result.posts} total={result.total} page={page} pages={result.pages} basePath="/search"
      params={{ q, sort: sort === "popular" ? "popular" : undefined, category: active?.slug }}
      filters={q ? [{ label: "All categories", href: url({ sort: sp.sort }), active: !active }, ...tree.roots.map((c) => ({ label: c.name, href: url({ category: c.slug, sort: sp.sort }), active: active?.slug === c.slug }))] : undefined}
      sorts={q ? [{ label: "Latest", href: url({ category: active?.slug }), active: sort === "latest" }, { label: "Most popular", href: url({ category: active?.slug, sort: "popular" }), active: sort === "popular" }] : undefined}
      empty={
        <div className="rounded-2xl border border-dashed border-steel py-16 text-center">
          <p className="font-serif text-2xl text-white">{q ? "No stories matched your search" : "What are you looking for?"}</p>
          <p className="mt-2 text-zinc-500">{q ? "Try different keywords, check the spelling, or remove filters." : "Search by title, content, category or tag."}</p>
          <Link href="/posts" className="btn-ghost mt-6">Browse all stories</Link>
        </div>
      }
    >
      <form action="/search" role="search" className="mb-10 flex max-w-2xl gap-2">
        <input name="q" defaultValue={q} type="search" placeholder="Search stories, genres, tags…" className="input !rounded-full !py-3" aria-label="Search" />
        <button className="btn-primary">Search</button>
      </form>
    </ListingPage>
  );
}
