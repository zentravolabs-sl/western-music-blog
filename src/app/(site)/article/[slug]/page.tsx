import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/site/ArticleView";
import { getArticle, getPrevNext, getRelated, getSettings } from "@/lib/queries";
import { abs, truncate } from "@/lib/utils";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [post, s] = await Promise.all([getArticle(slug), getSettings()]);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const title = post.seoTitle || post.title;
  const desc = post.metaDescription || truncate(post.excerpt, 160);
  const img = post.ogImage || post.featuredImage || s.defaultOgImage;
  const canonical = post.canonicalUrl || `/article/${post.slug}`;
  return {
    title, description: desc,
    keywords: post.focusKeyword || undefined,
    alternates: { canonical },
    openGraph: {
      title, description: desc, type: "article", url: abs(`/article/${post.slug}`),
      publishedTime: post.publishedAt?.toISOString(), modifiedTime: post.updatedAt.toISOString(),
      authors: post.author?.name ? [post.author.name] : undefined, images: img ? [{ url: img, alt: post.imageAlt || post.title }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description: desc, images: img ? [img] : undefined, site: s.twitter ? "@" + s.twitter.split("/").pop() : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) notFound();
  const [settings, related, pn] = await Promise.all([getSettings(), getRelated(post), getPrevNext(post.publishedAt!)]);
  return <ArticleView post={post} related={related} prev={pn.prev} next={pn.next} settings={settings} />;
}
