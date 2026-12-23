"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { addHomepageSectionAction, deleteHomepageSectionAction, saveHomepageAction, searchPostsAction, type SectionInput } from "@/actions/admin";

type S = SectionInput & { key: string; type: string };
type Cat = { id: string; name: string; depth: number };

const LABEL: Record<string, string> = {
  hero: "Featured stories / Hero", trending: "Trending articles", genres: "Browse music genres", "latest-news": "Latest music news",
  "new-articles": "New music articles", popular: "Popular articles", culture: "Music culture stories", decades: "Music by decade", newsletter: "Newsletter", custom: "Custom post list",
};
const HAS_MODE = ["hero", "trending", "popular", "latest-news", "new-articles", "culture", "custom"];
const HAS_CAT = ["hero", "latest-news", "new-articles", "culture", "custom", "genres"];
const NO_COUNT = ["decades", "newsletter"];

function ManualPicker({ ids, titles, onChange, remember }: { ids: string[]; titles: Record<string, string>; onChange: (ids: string[]) => void; remember: (id: string, t: string) => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ id: string; title: string }[]>([]);
  return (
    <div className="mt-3 rounded-lg border border-steel p-3">
      <p className="label">Selected articles (in order)</p>
      {ids.length === 0 && <p className="text-xs text-amber-400">None selected. The section stays hidden until you add articles.</p>}
      <ol className="space-y-1">
        {ids.map((id, i) => (
          <li key={id} className="flex items-center gap-2 text-sm text-zinc-200">
            <span className="w-5 text-zinc-500">{i + 1}.</span><span className="flex-1 truncate">{titles[id] ?? id}</span>
            <button type="button" className="btn-ghost btn-sm" disabled={i === 0} onClick={() => { const n = [...ids]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}>↑</button>
            <button type="button" className="btn-ghost btn-sm" disabled={i === ids.length - 1} onClick={() => { const n = [...ids]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); }}>↓</button>
            <button type="button" className="btn-danger btn-sm" onClick={() => onChange(ids.filter((x) => x !== id))}>×</button>
          </li>
        ))}
      </ol>
      <input className="input mt-3" placeholder="Search published articles to add…" value={q} aria-label="Search articles"
        onChange={async (e) => { setQ(e.target.value); if (e.target.value.trim().length < 2) return setRes([]); setRes(await searchPostsAction(e.target.value.trim())); }} />
      {res.length > 0 && (
        <ul className="mt-2 divide-y divide-steel/60 rounded-lg border border-steel">
          {res.filter((r) => !ids.includes(r.id)).map((r) => (
            <li key={r.id}><button type="button" className="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:bg-charcoal hover:text-pink" onClick={() => { remember(r.id, r.title); onChange([...ids, r.id]); setQ(""); setRes([]); }}>+ {r.title}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function HomepageManager({ initial, categories, titles: initTitles }: { initial: S[]; categories: Cat[]; titles: Record<string, string> }) {
  const router = useRouter();
  const [sections, setSections] = useState<S[]>(initial);
  const [titles, setTitles] = useState(initTitles);
  const [pending, start] = useTransition();
  const [dirty, setDirty] = useState(false);
  const patch = (i: number, p: Partial<S>) => { setSections((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x))); setDirty(true); };
  const move = (i: number, d: -1 | 1) => { setSections((s) => { const n = [...s]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; }); setDirty(true); };
  const save = () => start(async () => {
    const r = await saveHomepageAction(sections.map(({ key, type, ...s }) => { void key; void type; return s; }));
    if (r.ok) { toast.success(r.message!); setDirty(false); router.refresh(); } else toast.error(r.error!);
  });
  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-xl border border-steel bg-coal/95 p-3 backdrop-blur">
        <p className="text-sm text-zinc-400">{dirty ? <span className="text-amber-400">● Unsaved changes</span> : "All changes saved"}</p>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost btn-sm" onClick={() => start(async () => { const r = await addHomepageSectionAction(); r.ok ? toast.success(r.message!) : toast.error(r.error!); router.refresh(); })}>+ Add section</button>
          <button type="button" className="btn-primary btn-sm" disabled={pending || !dirty} onClick={save}>{pending ? "Saving…" : "Save homepage"}</button>
        </div>
      </div>
      {sections.map((s, i) => (
        <section key={s.id} className={`card ${s.enabled ? "" : "opacity-70"}`}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col"><button type="button" aria-label="Move up" disabled={i === 0} className="btn-ghost btn-sm !px-2 !py-0.5" onClick={() => move(i, -1)}>▲</button><button type="button" aria-label="Move down" disabled={i === sections.length - 1} className="btn-ghost btn-sm !px-2 !py-0.5 mt-1" onClick={() => move(i, 1)}>▼</button></div>
            <div className="min-w-0 flex-1"><p className="text-[11px] font-bold uppercase tracking-widest text-pink">{LABEL[s.type] ?? s.type}</p>
              <input className="input mt-1 font-semibold" value={s.title} onChange={(e) => patch(i, { title: e.target.value })} aria-label="Section title" /></div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300"><input type="checkbox" className="accent-pink" checked={s.enabled} onChange={(e) => patch(i, { enabled: e.target.checked })} />Enabled</label>
            {s.type === "custom" && <button type="button" className="btn-danger btn-sm" onClick={() => { if (confirm("Delete this section?")) start(async () => { const r = await deleteHomepageSectionAction(s.id); r.ok ? toast.success(r.message!) : toast.error(r.error!); router.refresh(); setSections((x) => x.filter((y) => y.id !== s.id)); }); }}>Delete</button>}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2"><label className="label">Subtitle</label><input className="input" value={s.subtitle} onChange={(e) => patch(i, { subtitle: e.target.value })} /></div>
            {!NO_COUNT.includes(s.type) && <div><label className="label">{s.type === "genres" ? "Max genres" : "Articles to show"}</label><input type="number" min={1} max={24} className="input" value={s.count} onChange={(e) => patch(i, { count: Math.max(1, Math.min(24, Number(e.target.value) || 1)) })} /></div>}
            {HAS_MODE.includes(s.type) && <div><label className="label">Selection</label><select className="input" value={s.mode} onChange={(e) => patch(i, { mode: e.target.value as "AUTO" | "MANUAL" })}><option value="AUTO">Automatic ({s.type === "popular" ? "most viewed" : s.type === "trending" ? "trending" : "latest"})</option><option value="MANUAL">Manual selection</option></select></div>}
            {HAS_CAT.includes(s.type) && (s.mode === "AUTO" || s.type === "genres") && (
              <div className="lg:col-span-2"><label className="label">{s.type === "genres" ? "Parent category (shows its subcategories)" : "Limit to category"}</label>
                <select className="input" value={s.categoryId ?? ""} onChange={(e) => patch(i, { categoryId: e.target.value || null })}><option value="">{s.type === "genres" ? "Select…" : "All categories"}</option>{categories.map((c) => <option key={c.id} value={c.id}>{"— ".repeat(c.depth)}{c.name}</option>)}</select></div>
            )}
          </div>
          {HAS_MODE.includes(s.type) && s.mode === "MANUAL" && <ManualPicker ids={s.postIds} titles={titles} remember={(id, t) => setTitles((x) => ({ ...x, [id]: t }))} onChange={(ids) => patch(i, { postIds: ids })} />}
        </section>
      ))}
    </div>
  );
}
