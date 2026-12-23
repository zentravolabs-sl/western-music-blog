import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, canPublish } from "@/lib/session";
import { getArticle, getRelated, getSettings } from "@/lib/queries";
import { ArticleView } from "@/components/site/ArticleView";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const row = await db.post.findUnique({ where: { id }, select: { slug: true, authorId: true, status: true } });
  if (!row) notFound();
  if (!canPublish(user.role) && row.authorId !== user.id) notFound();
  const post = await getArticle(row.slug, { preview: true });
  if (!post) notFound();
  const [settings, related] = await Promise.all([getSettings(), getRelated(post)]);
  return (
    <>
      <div className="sticky top-0 z-[60] flex items-center justify-between gap-3 bg-accent-gradient px-4 py-2 text-sm font-semibold text-white">
        <span>Preview mode · status: {post.status}{post.status !== "PUBLISHED" ? " (not visible to the public)" : ""}</span>
        <a href={`/admin/posts/${id}`} className="rounded-full bg-black/30 px-3 py-1 hover:bg-black/50">← Back to editor</a>
      </div>
      <Header />
      <main><ArticleView post={post} related={related} settings={settings} preview /></main>
      <Footer />
    </>
  );
}
