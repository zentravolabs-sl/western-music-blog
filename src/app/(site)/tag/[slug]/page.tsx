import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingPage, pageNum } from "@/components/site/ListingPage";
import { db } from "@/lib/db";
import { listPosts } from "@/lib/queries";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = await db.tag.findUnique({ where: { slug } });
  if (!tag) return { title: "Tag not found", robots: { index: false } };
  return {
    title: `${tag.name} — Tagged Stories`,
    description: `Stories tagged ${tag.name}.`,
    alternates: { canonical: `/tag/${tag.slug}` },
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const tag = await db.tag.findUnique({ where: { slug } });
  if (!tag) notFound();
  const page = pageNum((await searchParams).page);
  const { posts, total, pages } = await listPosts({ where: { tags: { some: { tagId: tag.id } } }, page });
  return (
    <ListingPage
      title={`#${tag.name}`} kicker="Tag" crumbs={[{ name: "Tags" }, { name: tag.name }]}
      posts={posts} total={total} page={page} pages={pages} basePath={`/tag/${tag.slug}`}
    />
  );
}
