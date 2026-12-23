"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { RichEditor } from "./editor/RichEditor";
import { ImageField } from "./ImageField";
import { savePostAction } from "@/actions/admin";
import { slugify } from "@/lib/utils";

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  slug: z.string().max(120),
  excerpt: z.string().max(500, "Excerpt must be under 500 characters"),
  content: z.string(),
  featuredImage: z.string(),
  imageAlt: z.string().max(200),
  primaryCategoryId: z.string(),
  categoryIds: z.array(z.string()),
  tags: z.array(z.string()),
  seoTitle: z.string().max(120),
  metaDescription: z.string().max(320),
  focusKeyword: z.string().max(100),
  canonicalUrl: z.string().max(1000),
  ogImage: z.string(),
  authorId: z.string(),
  publishedAt: z.string(),
});
export type PostFormValues = z.infer<typeof schema>;
export type EditorInitial = PostFormValues & { id?: string; status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED"; updatedAt?: string; slug: string };

type Props = {
  initial: EditorInitial;
  categories: { id: string; name: string; depth: number }[];
  authors: { id: string; name: string }[];
  tagSuggestions: string[];
  canPublish: boolean;
};

function toLocalInput(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function PostEditor({ initial, categories, authors, tagSuggestions, canPublish }: Props) {
  const router = useRouter();
  const form = useForm<PostFormValues>({ resolver: zodResolver(schema), defaultValues: { ...initial, publishedAt: toLocalInput(initial.publishedAt) } });
  const { register, control, handleSubmit, watch, setValue, getValues, reset, formState: { errors, isDirty } } = form;
  const [postId, setPostId] = useState(initial.id);
  const [status, setStatus] = useState(initial.status);
  const [busy, setBusy] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [tagInput, setTagInput] = useState("");
  const [showSeo, setShowSeo] = useState(false);
  const [restore, setRestore] = useState<PostFormValues | null>(null);
  const dirtyRef = useRef(false);
  const storeKey = `post-draft:${initial.id ?? "new"}`;

  const title = watch("title");
  const tags = watch("tags");
  const catIds = watch("categoryIds");
  const primary = watch("primaryCategoryId");
  const publishedAt = watch("publishedAt");
  const seoTitle = watch("seoTitle");
  const meta = watch("metaDescription");

  useEffect(() => { dirtyRef.current = isDirty; }, [isDirty]);

  // auto slug
  useEffect(() => { if (!slugTouched) setValue("slug", slugify(title || ""), { shouldDirty: true }); }, [title, slugTouched, setValue]);

  // Restore locally autosaved work if it is newer than the server copy
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as { at: number; values: PostFormValues };
      const serverTime = initial.updatedAt ? new Date(initial.updatedAt).getTime() : 0;
      if (saved.at > serverTime && JSON.stringify(saved.values) !== JSON.stringify(initial)) setRestore(saved.values);
      else localStorage.removeItem(storeKey);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Local autosave
  useEffect(() => {
    const t = setInterval(() => {
      if (!dirtyRef.current) return;
      try { localStorage.setItem(storeKey, JSON.stringify({ at: Date.now(), values: getValues() })); } catch {}
    }, 3000);
    return () => clearInterval(t);
  }, [getValues, storeKey]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => { if (dirtyRef.current) { e.preventDefault(); e.returnValue = ""; } };
    const onClick = (e: MouseEvent) => {
      if (!dirtyRef.current) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || !a.href || a.href.startsWith("javascript") || a.href === location.href) return;
      if (!window.confirm("You have unsaved changes. Leave without saving?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("beforeunload", beforeUnload); document.removeEventListener("click", onClick, true); };
  }, []);

  const save = useCallback(
    (target: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED", label: string, opts: { preview?: boolean } = {}) =>
      handleSubmit(async (v) => {
        const pw = opts.preview ? window.open("", "_blank") : null;
        setBusy(label);
        let date: string | null = v.publishedAt ? new Date(v.publishedAt).toISOString() : null;
        if (target === "PUBLISHED" && date && new Date(date) > new Date()) date = null; // "Publish now" ignores a future date
        const r = await savePostAction({ ...v, id: postId, status: target, publishedAt: date, tags: v.tags });
        setBusy(null);
        if (!r.ok) { pw?.close(); return toast.error(r.error || "Could not save"); }
        toast.success(r.message || "Saved");
        try { localStorage.removeItem(storeKey); } catch {}
        reset(getValues());
        dirtyRef.current = false;
        setPostId(r.id);
        // reflect the status the server actually stored
        setStatus(target);
        if (opts.preview && r.id) pw!.location.href = `/admin/preview/${r.id}`;
        if (!postId && r.id) router.replace(`/admin/posts/${r.id}`);
        else router.refresh();
      }, (errs) => { toast.error(Object.values(errs)[0]?.message?.toString() || "Please fix the highlighted fields"); })(),
    [handleSubmit, postId, reset, getValues, router, storeKey],
  );

  const addTag = (raw: string) => {
    const parts = raw.split(",").map((t) => t.trim()).filter(Boolean);
    if (!parts.length) return;
    const cur = getValues("tags");
    const next = [...cur];
    parts.forEach((p) => { if (!next.some((t) => t.toLowerCase() === p.toLowerCase())) next.push(p); });
    setValue("tags", next.slice(0, 20), { shouldDirty: true });
    setTagInput("");
  };

  const live = status === "PUBLISHED" || status === "SCHEDULED";
  const future = useMemo(() => !!publishedAt && new Date(publishedAt) > new Date(), [publishedAt]);
  const err = (m?: string) => m && <p className="mt-1 text-xs text-red-400">{m}</p>;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]" noValidate>
      {restore && (
        <div className="xl:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <span>We found unsaved changes from an earlier session on this browser.</span>
          <span className="flex gap-2">
            <button type="button" className="btn-primary btn-sm" onClick={() => { reset(restore, { keepDefaultValues: true }); setValue("title", restore.title, { shouldDirty: true }); setSlugTouched(true); setRestore(null); dirtyRef.current = true; toast.success("Restored"); }}>Restore</button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => { localStorage.removeItem(storeKey); setRestore(null); }}>Discard</button>
          </span>
        </div>
      )}

      <div className="min-w-0 space-y-5">
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" {...register("title")} className="input !py-3 font-serif text-2xl font-bold" placeholder="Write a great headline" />
          {err(errors.title?.message)}
        </div>
        <div>
          <label className="label" htmlFor="slug">Permalink</label>
          <div className="flex items-center gap-2 text-sm text-zinc-500"><span className="shrink-0">/article/</span>
            <input id="slug" {...register("slug", { onChange: () => setSlugTouched(true) })} className="input !py-1.5" />
            <button type="button" className="btn-ghost btn-sm shrink-0" onClick={() => { setSlugTouched(false); setValue("slug", slugify(getValues("title")), { shouldDirty: true }); }}>Reset</button>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="excerpt">Excerpt</label>
          <textarea id="excerpt" {...register("excerpt")} rows={3} className="input" placeholder="One or two sentences that sell the story." />
          <p className="hint">{watch("excerpt").length}/500 · shown on cards and at the top of the article</p>{err(errors.excerpt?.message)}
        </div>
        <div>
          <span className="label">Article</span>
          <Controller control={control} name="content" render={({ field }) => <RichEditor value={field.value} onChange={(v) => field.onChange(v)} />} />
        </div>

        <section className="card">
          <button type="button" onClick={() => setShowSeo(!showSeo)} className="flex w-full items-center justify-between text-left font-serif text-lg font-bold text-white" aria-expanded={showSeo}>
            SEO &amp; social <span className="text-sm text-zinc-500">{showSeo ? "Hide" : "Show"}</span>
          </button>
          {showSeo && (
            <div className="mt-4 space-y-4">
              <div><label className="label" htmlFor="seoTitle">SEO title</label><input id="seoTitle" {...register("seoTitle")} className="input" placeholder={title} /><p className="hint">{seoTitle.length}/60 recommended</p></div>
              <div><label className="label" htmlFor="meta">Meta description</label><textarea id="meta" {...register("metaDescription")} rows={3} className="input" /><p className="hint">{meta.length}/160 recommended</p></div>
              <div><label className="label" htmlFor="fk">Focus keyword</label><input id="fk" {...register("focusKeyword")} className="input" /></div>
              <div><label className="label" htmlFor="canon">Canonical URL</label><input id="canon" {...register("canonicalUrl")} className="input" placeholder="Leave empty to use the default" /></div>
              <Controller control={control} name="ogImage" render={({ field }) => <ImageField label="Open Graph image" value={field.value} onChange={field.onChange} />} />
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-5 xl:sticky xl:top-4 xl:self-start">
        <section className="card space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-serif text-lg font-bold text-white">Publish</h2>
            <span className="rounded-full bg-charcoal px-2.5 py-1 text-[11px] font-bold text-zinc-300">{live && !future && status === "SCHEDULED" ? "PUBLISHED" : status}</span></div>
          <div>
            <label className="label" htmlFor="date">Publication date</label>
            <input id="date" type="datetime-local" suppressHydrationWarning {...register("publishedAt")} className="input" />
            <p className="hint">{future ? "Future date: use Schedule." : "Leave empty to publish immediately."}</p>
          </div>
          {canPublish && (
            <div><label className="label" htmlFor="author">Author</label>
              <select id="author" {...register("authorId")} className="input">{authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
          )}
          <div className="flex flex-wrap gap-2">
            {live ? (
              <>
                <button type="button" disabled={!!busy} onClick={() => save(status === "SCHEDULED" && future ? "SCHEDULED" : "PUBLISHED", "update")} className="btn-primary flex-1">{busy === "update" ? "Saving…" : "Update"}</button>
                <button type="button" disabled={!!busy} onClick={() => save("DRAFT", "draft")} className="btn-ghost">{busy === "draft" ? "…" : "Unpublish"}</button>
              </>
            ) : canPublish ? (
              <>
                <button type="button" disabled={!!busy} onClick={() => save("DRAFT", "draft")} className="btn-ghost flex-1">{busy === "draft" ? "Saving…" : "Save draft"}</button>
                {future
                  ? <button type="button" disabled={!!busy} onClick={() => save("SCHEDULED", "schedule")} className="btn-primary flex-1">{busy === "schedule" ? "…" : "Schedule"}</button>
                  : <button type="button" disabled={!!busy} onClick={() => save("PUBLISHED", "publish")} className="btn-primary flex-1">{busy === "publish" ? "Publishing…" : "Publish"}</button>}
              </>
            ) : (
              <button type="button" disabled={!!busy} onClick={() => save("DRAFT", "draft")} className="btn-primary flex-1">{busy === "draft" ? "Saving…" : "Save draft"}</button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} onClick={() => save(status === "ARCHIVED" ? "ARCHIVED" : status === "PUBLISHED" || status === "SCHEDULED" ? status : "DRAFT", "preview", { preview: true })} className="btn-ghost btn-sm flex-1">Save &amp; preview</button>
            {canPublish && postId && status !== "ARCHIVED" && <button type="button" disabled={!!busy} onClick={() => save("ARCHIVED", "archive")} className="btn-ghost btn-sm">Archive</button>}
          </div>
          {isDirty && <p className="text-xs text-amber-400">● Unsaved changes (autosaved locally)</p>}
        </section>

        <section className="card space-y-3">
          <h2 className="font-serif text-lg font-bold text-white">Categories</h2>
          <div><label className="label" htmlFor="primary">Primary category</label>
            <select id="primary" {...register("primaryCategoryId")} className="input"><option value="">Select…</option>{categories.map((c) => <option key={c.id} value={c.id}>{"— ".repeat(c.depth)}{c.name}</option>)}</select></div>
          <div><span className="label">Also show in</span>
            <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-steel p-2">
              {categories.filter((c) => c.id !== primary).map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300" style={{ paddingLeft: c.depth * 14 }}>
                  <input type="checkbox" className="accent-pink" checked={catIds.includes(c.id)} onChange={(e) => setValue("categoryIds", e.target.checked ? [...catIds, c.id] : catIds.filter((x) => x !== c.id), { shouldDirty: true })} />{c.name}
                </label>
              ))}
            </div></div>
        </section>

        <section className="card space-y-3">
          <h2 className="font-serif text-lg font-bold text-white">Tags</h2>
          <div className="flex flex-wrap gap-1.5">{tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2.5 py-1 text-xs text-zinc-200">#{t}<button type="button" aria-label={`Remove ${t}`} className="text-zinc-500 hover:text-red-400" onClick={() => setValue("tags", tags.filter((x) => x !== t), { shouldDirty: true })}>×</button></span>
          ))}</div>
          <input list="tag-suggestions" value={tagInput} onChange={(e) => { if (e.target.value.endsWith(",")) addTag(e.target.value); else setTagInput(e.target.value); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(tagInput); } }} onBlur={() => addTag(tagInput)} className="input" placeholder="Type a tag, press Enter" aria-label="Add tag" />
          <datalist id="tag-suggestions">{tagSuggestions.map((t) => <option key={t} value={t} />)}</datalist>
        </section>

        <section className="card space-y-3">
          <h2 className="font-serif text-lg font-bold text-white">Featured image</h2>
          <Controller control={control} name="featuredImage" render={({ field }) => <ImageField label="Image" value={field.value} onChange={field.onChange} onAlt={(a) => !getValues("imageAlt") && setValue("imageAlt", a, { shouldDirty: true })} />} />
          <div><label className="label" htmlFor="alt">Alt text</label><input id="alt" {...register("imageAlt")} className="input" placeholder="Describe the image for screen readers" /></div>
        </section>
      </aside>
    </form>
  );
}
