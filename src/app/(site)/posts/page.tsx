import type { Metadata } from "next";
import { ListingPage, pageNum } from "@/components/site/ListingPage";
import { categoryFilter, descendantIds, getCategoryTree, listPosts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "All Stories",
  description: "Every story, feature and news item from the magazine, newest first.",
  alternates: { canonical: "/posts" },
};
export const revalidate = 60;
type SP = Promise<{ page?: string; sort?: string; category?: string }>;

export default async function AllPosts({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = pageNum(sp.page);
  const sort = sp.sort === "popular" ? "popular" : "latest";
  const tree = await getCategoryTree();
  const active = sp.category ? tree.all.find((c) => c.slug === sp.category) : undefined;
  const where = active ? categoryFilter(await descendantIds(active.id)) : undefined;
  const { posts, total, pages } = await listPosts({ where, sort, page });
  const q = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]);
    return p.toString() ? `/posts?${p}` : "/posts";
  };
  return (
    <ListingPage
      title="All Stories" kicker="The archive" description="Every story from the magazine. Filter by category or see what readers love most."
      crumbs={[{ name: "All Stories" }]} posts={posts} total={total} page={page} pages={pages} basePath="/posts"
      params={{ sort: sort === "popular" ? "popular" : undefined, category: active?.slug }}
      filters={[{ label: "All", href: q({ sort: sp.sort }), active: !active }, ...tree.roots.map((c) => ({ label: c.name, href: q({ category: c.slug, sort: sp.sort }), active: active?.slug === c.slug }))]}
      sorts={[{ label: "Latest", href: q({ category: active?.slug }), active: sort === "latest" }, { label: "Most popular", href: q({ category: active?.slug, sort: "popular" }), active: sort === "popular" }]}
    />
  );
}
