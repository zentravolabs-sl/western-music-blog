import { db } from "@/lib/db";
import { getCategoryTree } from "@/lib/queries";
import { canPublish, type SessionUser } from "@/lib/session";
import { PostEditor, type EditorInitial } from "@/components/admin/PostEditor";

export async function EditorLoader({ user, postId }: { user: SessionUser; postId?: string }) {
  const [tree, authors, tags, post] = await Promise.all([
    getCategoryTree(true),
    db.user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.tag.findMany({ select: { name: true }, orderBy: { name: "asc" }, take: 300 }),
    postId ? db.post.findUnique({ where: { id: postId }, include: { categories: true, tags: { include: { tag: true } } } }) : null,
  ]);
  const flat: { id: string; name: string; depth: number }[] = [];
  const walk = (nodes: typeof tree.roots, depth: number) => nodes.forEach((n) => { flat.push({ id: n.id, name: n.isActive ? n.name : `${n.name} (inactive)`, depth }); walk(n.children, depth + 1); });
  walk(tree.roots, 0);

  if (postId && !post) return null;
  const initial: EditorInitial = post
    ? {
        id: post.id, status: post.status === "SCHEDULED" && post.publishedAt && post.publishedAt <= new Date() ? "PUBLISHED" : post.status,
        updatedAt: post.updatedAt.toISOString(), title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content,
        featuredImage: post.featuredImage ?? "", imageAlt: post.imageAlt ?? "", primaryCategoryId: post.primaryCategoryId ?? "",
        categoryIds: post.categories.map((c) => c.categoryId).filter((c) => c !== post.primaryCategoryId), tags: post.tags.map((t) => t.tag.name),
        seoTitle: post.seoTitle ?? "", metaDescription: post.metaDescription ?? "", focusKeyword: post.focusKeyword ?? "",
        canonicalUrl: post.canonicalUrl ?? "", ogImage: post.ogImage ?? "", authorId: post.authorId ?? user.id,
        publishedAt: post.publishedAt?.toISOString() ?? "",
      }
    : {
        status: "DRAFT", title: "", slug: "", excerpt: "", content: "", featuredImage: "", imageAlt: "", primaryCategoryId: "", categoryIds: [], tags: [],
        seoTitle: "", metaDescription: "", focusKeyword: "", canonicalUrl: "", ogImage: "", authorId: user.id, publishedAt: "",
      };
  if (post && !canPublish(user.role) && post.authorId !== user.id) return "forbidden" as const;
  return <PostEditor initial={initial} categories={flat} authors={authors} tagSuggestions={tags.map((t) => t.name)} canPublish={canPublish(user.role)} />;
}
