"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export async function uploadFile(file: File, alt?: string): Promise<{ id: string; url: string; alt: string | null }> {
  const fd = new FormData();
  fd.append("file", file);
  if (alt) fd.append("alt", alt);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json;
}

export function MediaPicker({ onPick, onClose }: { onPick: (m: { url: string; alt: string | null }) => void; onClose: () => void }) {
  const [items, setItems] = useState<{ id: string; url: string; alt: string | null }[] | null>(null);
  useEffect(() => {
    fetch("/api/media").then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => setItems([]));
  }, []);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Media library">
      <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-steel bg-coal p-5">
        <div className="mb-4 flex items-center justify-between"><h3 className="font-serif text-xl font-bold text-white">Media library</h3><button type="button" onClick={onClose} className="btn-ghost btn-sm">Close</button></div>
        {items === null ? <p className="text-sm text-zinc-500">Loading…</p> : items.length === 0 ? <p className="text-sm text-zinc-500">No images yet. Upload one first.</p> : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => { onPick(m); onClose(); }} className="group relative block aspect-square w-full overflow-hidden rounded-lg border border-steel hover:border-pink">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.alt ?? ""} className="h-full w-full object-cover" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Controlled image field: paste URL, upload, or choose from the media library. */
export function ImageField({ value, onChange, label = "Image", onAlt }: { value: string; onChange: (v: string) => void; label?: string; onAlt?: (alt: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);
  return (
    <div>
      <span className="label">{label}</span>
      {value && (
        <div className="relative mb-2 aspect-video w-full overflow-hidden rounded-lg border border-steel bg-charcoal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-full w-full object-cover" />
          <button type="button" onClick={() => onChange("")} className="absolute right-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white hover:bg-red-600">Remove</button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} className="btn-ghost btn-sm" onClick={() => ref.current?.click()}>{busy ? "Uploading…" : "Upload"}</button>
        <button type="button" className="btn-ghost btn-sm" onClick={() => setPicker(true)}>Media library</button>
      </div>
      <input
        type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="…or paste an image URL" className="input mt-2" aria-label={`${label} URL`}
      />
      <input
        ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          try { const m = await uploadFile(f); onChange(m.url); toast.success("Image uploaded"); } catch (err) { toast.error(err instanceof Error ? err.message : "Upload failed"); } finally { setBusy(false); }
        }}
      />
      {picker && <MediaPicker onClose={() => setPicker(false)} onPick={(m) => { onChange(m.url); if (m.alt && onAlt) onAlt(m.alt); }} />}
    </div>
  );
}
