import type { Metadata } from "next";
import { ListingPage, pageNum } from "@/components/site/ListingPage";
import { categoryFilter, descendantIds, getCategoryTree, listPosts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Music News",
  description: "The latest western music news: releases, tours, festivals, awards and industry stories.",
  alternates: { canonical: "/news" },
};
export const revalidate = 60;

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = pageNum((await searchParams).page);
  const tree = await getCategoryTree();
  const news = tree.all.find((c) => c.slug === "music-news");
  const where = news ? categoryFilter(await descendantIds(news.id)) : undefined;
  const { posts, total, pages } = await listPosts({ where, page });
  return (
    <ListingPage
      title="Music News" kicker="Newsroom" description={news?.description ?? "The latest from the world of music."}
      crumbs={[{ name: "Music News" }]} posts={posts} total={total} page={page} pages={pages} basePath="/news"
      subcategories={news?.children.map((c) => ({ label: c.name, href: `/category/${c.path.join("/")}` }))}
    />
  );
}
