import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getCategoryTree } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { HomepageManager } from "@/components/admin/HomepageManager";

export const metadata = { title: "Homepage Manager" };

export default async function HomepageAdmin() {
  await requireUser(["ADMIN", "EDITOR"]);
  const [sections, tree] = await Promise.all([db.homepageSection.findMany({ orderBy: { order: "asc" } }), getCategoryTree(true)]);
  const ids = [...new Set(sections.flatMap((s) => s.postIds))];
  const posts = ids.length ? await db.post.findMany({ where: { id: { in: ids } }, select: { id: true, title: true } }) : [];
  const flat: { id: string; name: string; depth: number }[] = [];
  const walk = (n: typeof tree.roots, d: number) => n.forEach((c) => { flat.push({ id: c.id, name: c.name, depth: d }); walk(c.children, d + 1); });
  walk(tree.roots, 0);
  return (
    <>
      <AdminHeader title="Homepage Manager" desc="Turn sections on or off, rename them, reorder, set how many articles appear, and choose automatic or hand-picked stories. Empty sections are never shown to visitors." />
      <HomepageManager
        initial={sections.map((s) => ({ id: s.id, key: s.key, type: s.type, title: s.title, subtitle: s.subtitle ?? "", enabled: s.enabled, count: s.count, mode: s.mode as "AUTO" | "MANUAL", postIds: s.postIds, categoryId: s.categoryId }))}
        categories={flat} titles={Object.fromEntries(posts.map((p) => [p.id, p.title]))}
      />
    </>
  );
}
