"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { ImageField } from "./ImageField";
import { saveCategoryAction } from "@/actions/admin";
import { slugify } from "@/lib/utils";

export type CategoryFormData = {
  id?: string; name: string; slug: string; description: string; image: string; parentId: string; order: number;
  isActive: boolean; showInNav: boolean; seoTitle: string; seoDescription: string;
};

export function CategoryForm({ initial, parents }: { initial: CategoryFormData; parents: { id: string; name: string; depth: number }[] }) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [touched, setTouched] = useState(!!initial.id);
  const [image, setImage] = useState(initial.image);
  return (
    <ActionForm action={saveCategoryAction} onDone={(r) => { if (r.ok) { router.push("/admin/categories"); router.refresh(); } }} className="grid max-w-4xl gap-6 lg:grid-cols-[1fr_300px]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="card space-y-4">
        <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required value={name} onChange={(e) => { setName(e.target.value); if (!touched) setSlug(slugify(e.target.value)); }} className="input" /></div>
        <div><label className="label" htmlFor="slug">Slug</label><input id="slug" name="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setTouched(true); }} className="input" /></div>
        <div><label className="label" htmlFor="parentId">Parent category</label>
          <select id="parentId" name="parentId" defaultValue={initial.parentId} className="input"><option value="">None (top level)</option>
            {parents.filter((p) => p.id !== initial.id).map((p) => <option key={p.id} value={p.id}>{"— ".repeat(p.depth)}{p.name}</option>)}</select></div>
        <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={initial.description} className="input" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label" htmlFor="order">Display order</label><input id="order" name="order" type="number" min={0} defaultValue={initial.order} className="input" /></div>
          <div className="space-y-2 pt-6 text-sm text-zinc-300">
            <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="accent-pink" /> Active</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="showInNav" defaultChecked={initial.showInNav} className="accent-pink" /> Show in navigation</label>
          </div>
        </div>
        <fieldset className="space-y-4 border-t border-steel pt-4"><legend className="label">SEO</legend>
          <div><label className="label" htmlFor="seoTitle">SEO title</label><input id="seoTitle" name="seoTitle" defaultValue={initial.seoTitle} className="input" /></div>
          <div><label className="label" htmlFor="seoDescription">Meta description</label><textarea id="seoDescription" name="seoDescription" rows={2} defaultValue={initial.seoDescription} className="input" /></div>
        </fieldset>
      </div>
      <div className="space-y-4">
        <div className="card"><ImageField label="Category image" value={image} onChange={setImage} /><input type="hidden" name="image" value={image} /></div>
        <button className="btn-primary w-full">{initial.id ? "Save changes" : "Create category"}</button>
      </div>
    </ActionForm>
  );
}
