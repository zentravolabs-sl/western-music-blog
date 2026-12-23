"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { uploadFile } from "./ImageField";
import { ActionForm, ConfirmButton } from "@/components/ActionForm";
import { deleteMediaAction, updateMediaAction } from "@/actions/admin";

type M = { id: string; url: string; alt: string | null; width: number | null; height: number | null; bytes: number | null };

export function MediaManager({ items, canDelete }: { items: M[]; canDelete: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const f of Array.from(files)) {
      try { await uploadFile(f); toast.success(`Uploaded ${f.name}`); } catch (e) { toast.error(`${f.name}: ${e instanceof Error ? e.message : "failed"}`); }
    }
    setBusy(false);
    router.refresh();
  };
  return (
    <>
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}
        className="mb-8 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-steel p-8 text-center">
        <p className="text-zinc-400">Drag images here, or</p>
        <button className="btn-primary" disabled={busy} onClick={() => ref.current?.click()}>{busy ? "Uploading…" : "Choose images"}</button>
        <p className="text-xs text-zinc-600">JPG, PNG, WebP or GIF · up to 5 MB each</p>
        <input ref={ref} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((m) => (
          <li key={m.id} className="card !p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.url} alt={m.alt ?? ""} loading="lazy" className="aspect-video w-full rounded-lg object-cover" />
            <ActionForm action={updateMediaAction} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={m.id} />
              <input name="alt" defaultValue={m.alt ?? ""} placeholder="Alt text" className="input !py-1.5 text-xs" aria-label="Alt text" />
              <button className="btn-ghost btn-sm">Save</button>
            </ActionForm>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-zinc-500">
              <button className="hover:text-pink" onClick={() => { navigator.clipboard.writeText(location.origin + m.url.replace(/^(?!http)/, "")); toast.success("URL copied"); }}>Copy URL</button>
              {m.bytes ? <span>{Math.round(m.bytes / 1024)} KB</span> : null}
              {canDelete && <ConfirmButton confirm="Delete this image? Posts using it will show a broken image." action={() => deleteMediaAction(m.id).then((r) => { router.refresh(); return r; })}>Delete</ConfirmButton>}
            </div>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="py-10 text-center text-zinc-500">Your library is empty.</p>}
    </>
  );
}
