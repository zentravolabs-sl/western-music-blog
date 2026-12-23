"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { saveNavigationAction } from "@/actions/admin";

type L = { label: string; href: string };

export function NavigationManager({ links: init, auto: a0, max: m0, categories }: { links: L[]; auto: boolean; max: number; categories: string[] }) {
  const [links, setLinks] = useState<L[]>(init);
  const [auto, setAuto] = useState(a0);
  const [max, setMax] = useState(m0);
  const [pending, start] = useTransition();
  const set = (i: number, p: Partial<L>) => setLinks((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => setLinks((l) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
      <section className="card space-y-3">
        <h2 className="font-serif text-lg font-bold text-white">Menu links</h2>
        <p className="text-xs text-zinc-500">These appear first in the header and footer, in this order.</p>
        {links.map((l, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex flex-col gap-1"><button type="button" aria-label="Up" disabled={i === 0} onClick={() => move(i, -1)} className="btn-ghost btn-sm !px-1.5 !py-0">▲</button><button type="button" aria-label="Down" disabled={i === links.length - 1} onClick={() => move(i, 1)} className="btn-ghost btn-sm !px-1.5 !py-0">▼</button></div>
            <input className="input" value={l.label} placeholder="Label" aria-label="Label" onChange={(e) => set(i, { label: e.target.value })} />
            <input className="input" value={l.href} placeholder="/path or https://…" aria-label="Link" onChange={(e) => set(i, { href: e.target.value })} />
            <button type="button" className="btn-danger btn-sm" aria-label="Remove link" onClick={() => setLinks((x) => x.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <button type="button" className="btn-ghost btn-sm" disabled={links.length >= 12} onClick={() => setLinks((l) => [...l, { label: "", href: "/" }])}>+ Add link</button>
      </section>
      <section className="card space-y-4">
        <h2 className="font-serif text-lg font-bold text-white">Category menu</h2>
        <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" className="accent-pink" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Automatically add top-level categories to the menu</label>
        <div><label className="label" htmlFor="max">Maximum categories in the menu</label><input id="max" type="number" min={0} max={12} value={max} onChange={(e) => setMax(Number(e.target.value))} className="input max-w-[120px]" /></div>
        <div><p className="label">Currently in menu</p>{categories.length ? <ul className="flex flex-wrap gap-2">{categories.map((c) => <li key={c} className="rounded-full bg-charcoal px-3 py-1 text-xs text-zinc-300">{c}</li>)}</ul> : <p className="text-xs text-zinc-500">None</p>}
          <p className="hint">Hide or show a single category and change its order from <Link href="/admin/categories" className="text-pink underline">Categories</Link>. Subcategories appear in dropdowns.</p></div>
      </section>
      <div className="lg:col-span-2"><button className="btn-primary" disabled={pending} onClick={() => start(async () => { const r = await saveNavigationAction(links, auto, max); r.ok ? toast.success(r.message!) : toast.error(r.error!); })}>{pending ? "Saving…" : "Save navigation"}</button></div>
    </div>
  );
}
