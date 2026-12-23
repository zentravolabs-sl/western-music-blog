import { db } from "@/lib/db";
import { getSettings, publicWhere } from "@/lib/queries";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const [s, posts] = await Promise.all([
    getSettings(),
    db.post.findMany({
      where: publicWhere(), orderBy: { publishedAt: "desc" }, take: 30,
      select: { title: true, slug: true, excerpt: true, publishedAt: true, primaryCategory: { select: { name: true } }, author: { select: { name: true } } },
    }),
  ]);
  const items = posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE_URL}/article/${p.slug}</link><guid isPermaLink="true">${SITE_URL}/article/${p.slug}</guid><pubDate>${p.publishedAt!.toUTCString()}</pubDate><description>${esc(p.excerpt)}</description>${p.primaryCategory ? `<category>${esc(p.primaryCategory.name)}</category>` : ""}${p.author ? `<dc:creator>${esc(p.author.name)}</dc:creator>` : ""}</item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${esc(s.siteName)}</title><link>${SITE_URL}</link><description>${esc(s.siteDescription)}</description><language>en</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=600" } });
}
