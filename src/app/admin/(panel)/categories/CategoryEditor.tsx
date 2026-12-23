import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getCategoryTree } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CategoryForm, type CategoryFormData } from "@/components/admin/CategoryForm";

export const metadata = { title: "Category" };

export async function CategoryEditor({ id, parent }: { id?: string; parent?: string }) {
  await requireUser();
  const tree = await getCategoryTree(true);
  const flat: { id: string; name: string; depth: number }[] = [];
  const walk = (nodes: typeof tree.roots, depth: number) => nodes.forEach((n) => { flat.push({ id: n.id, name: n.name, depth }); walk(n.children, depth + 1); });
  walk(tree.roots, 0);
  // exclude own subtree from parent choices
  let parents = flat;
  if (id) {
    const bad = new Set<string>(); const collect = (n?: (typeof tree.roots)[number]) => { if (!n) return; bad.add(n.id); n.children.forEach(collect); };
    collect(tree.map.get(id)); parents = flat.filter((p) => !bad.has(p.id));
  }
  const c = id ? await db.category.findUnique({ where: { id } }) : null;
  if (id && !c) notFound();
  const initial: CategoryFormData = c
    ? { id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", image: c.image ?? "", parentId: c.parentId ?? "", order: c.order, isActive: c.isActive, showInNav: c.showInNav, seoTitle: c.seoTitle ?? "", seoDescription: c.seoDescription ?? "" }
    : { name: "", slug: "", description: "", image: "", parentId: parent ?? "", order: 99, isActive: true, showInNav: true, seoTitle: "", seoDescription: "" };
  return (<><AdminHeader title={c ? `Edit ${c.name}` : "New category"} /><CategoryForm initial={initial} parents={parents} /></>);
}
