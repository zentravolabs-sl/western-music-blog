"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import toast from "react-hot-toast";
import { ConfirmButton } from "@/components/ActionForm";
import { deleteCategoryAction, moveCategoryAction, toggleCategoryAction } from "@/actions/admin";

export function CategoryRowActions({ id, isActive, showInNav }: { id: string; isActive: boolean; showInNav: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => start(async () => { const r = await fn(); if (!r.ok) toast.error(r.error || "Failed"); router.refresh(); });
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <button disabled={pending} aria-label="Move up" className="btn-ghost btn-sm" onClick={() => run(() => moveCategoryAction(id, "up"))}>↑</button>
      <button disabled={pending} aria-label="Move down" className="btn-ghost btn-sm" onClick={() => run(() => moveCategoryAction(id, "down"))}>↓</button>
      <button disabled={pending} className={`btn-ghost btn-sm ${isActive ? "!border-emerald-500/40 !text-emerald-400" : "!text-zinc-500"}`} onClick={() => run(() => toggleCategoryAction(id, "isActive"))}>{isActive ? "Active" : "Inactive"}</button>
      <button disabled={pending} className={`btn-ghost btn-sm ${showInNav ? "" : "!text-zinc-500"}`} onClick={() => run(() => toggleCategoryAction(id, "showInNav"))}>{showInNav ? "In menu" : "Hidden"}</button>
      <Link href={`/admin/categories/new?parent=${id}`} className="btn-ghost btn-sm">+ Sub</Link>
      <Link href={`/admin/categories/${id}`} className="btn-ghost btn-sm">Edit</Link>
      <ConfirmButton confirm="Delete this category? Its subcategories move up one level, and posts keep existing but lose this category." action={() => deleteCategoryAction(id).then((r) => { router.refresh(); return r; })}>Delete</ConfirmButton>
    </div>
  );
}
