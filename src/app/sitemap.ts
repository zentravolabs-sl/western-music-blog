import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { publicWhere } from "@/lib/queries";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, cats, tags] = await Promise.all([
    db.post.findMany({ where: publicWhere(), select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" }, take: 5000 }),
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true, parent: { select: { slug: true, parent: { select: { slug: true } } } } } }),
    db.tag.findMany({ where: { posts: { some: { post: publicWhere() } } }, select: { slug: true } }),
  ]);
  const statics = ["", "/news", "/posts", "/about", "/contact", "/privacy-policy", "/terms", "/editorial-policy"].map((p) => ({
    url: `${SITE_URL}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.6,
  }));
  return [
    ...statics,
    ...cats.map((c) => ({
      url: `${SITE_URL}/category/${[c.parent?.parent?.slug, c.parent?.slug, c.slug].filter(Boolean).join("/")}`,
      lastModified: c.updatedAt, changeFrequency: "daily" as const, priority: 0.7,
    })),
    ...posts.map((p) => ({ url: `${SITE_URL}/article/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...tags.map((t) => ({ url: `${SITE_URL}/tag/${t.slug}`, changeFrequency: "weekly" as const, priority: 0.4 })),
  ];
}
