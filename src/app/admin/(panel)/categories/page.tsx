import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getCategoryTree } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CategoryRowActions } from "@/components/admin/CategoryRowActions";

export const metadata = { title: "Categories" };

export default async function Categories() {
  await requireUser();
  const [tree, counts] = await Promise.all([getCategoryTree(true), db.postCategory.groupBy({ by: ["categoryId"], _count: { _all: true } })]);
  const cm = new Map(counts.map((c) => [c.categoryId, c._count._all]));
  const rows: { n: (typeof tree.roots)[number]; depth: number }[] = [];
  const walk = (nodes: typeof tree.roots, depth: number) => nodes.forEach((n) => { rows.push({ n, depth }); walk(n.children, depth + 1); });
  walk(tree.roots, 0);
  return (
    <>
      <AdminHeader title="Categories" desc="Organise stories into categories and unlimited subcategories. New categories appear in the menu, category pages and the post editor automatically." action={{ href: "/admin/categories/new", label: "+ New category" }} />
      <div className="overflow-x-auto rounded-2xl border border-steel/70">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-charcoal text-xs uppercase tracking-wider text-zinc-500"><tr><th className="p-3">Name</th><th className="p-3">URL</th><th className="p-3">Posts</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-steel/60">
            {rows.map(({ n, depth }) => (
              <tr key={n.id} className={n.isActive ? "" : "opacity-60"}>
                <td className="p-3 font-semibold text-zinc-100" style={{ paddingLeft: 12 + depth * 24 }}>{depth > 0 && <span className="mr-2 text-zinc-600">└</span>}{n.name}</td>
                <td className="p-3 text-zinc-500">/category/{n.path.join("/")}</td>
                <td className="p-3 text-zinc-400">{cm.get(n.id) ?? 0}</td>
                <td className="p-3"><CategoryRowActions id={n.id} isActive={n.isActive} showInNav={n.showInNav} /></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="p-10 text-center text-zinc-500">No categories yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
