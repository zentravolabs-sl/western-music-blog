"use client";

import { useState } from "react";
import { ActionForm } from "@/components/ActionForm";
import { ImageField } from "./ImageField";
import { saveSettingsAction } from "@/actions/admin";

type S = Record<string, string>;
const T = ({ id, label, s, hint, area }: { id: string; label: string; s: S; hint?: string; area?: boolean }) => (
  <div><label className="label" htmlFor={id}>{label}</label>
    {area ? <textarea id={id} name={id} rows={3} defaultValue={s[id]} className="input" /> : <input id={id} name={id} defaultValue={s[id]} className="input" />}
    {hint && <p className="hint">{hint}</p>}</div>
);

export function SiteSettingsForm({ s }: { s: S }) {
  const [ad, setAd] = useState(s.adImage);
  return (
    <ActionForm action={saveSettingsAction} className="max-w-3xl space-y-6">
      <input type="hidden" name="group" value="site" />
      <section className="card grid gap-4 sm:grid-cols-2">
        <h2 className="font-serif text-lg font-bold text-white sm:col-span-2">Identity</h2>
        <T id="siteName" label="Site name" s={s} /><T id="tagline" label="Tagline" s={s} />
        <div className="sm:col-span-2"><T id="siteDescription" label="Site description" s={s} area /></div>
        <T id="contactEmail" label="Contact email" s={s} />
      </section>
      <section className="card grid gap-4 sm:grid-cols-2">
        <h2 className="font-serif text-lg font-bold text-white sm:col-span-2">Social links</h2>
        <T id="twitter" label="X / Twitter URL" s={s} /><T id="instagram" label="Instagram URL" s={s} /><T id="youtube" label="YouTube URL" s={s} /><T id="spotify" label="Spotify URL" s={s} />
      </section>
      <section className="card grid gap-4 sm:grid-cols-2">
        <h2 className="font-serif text-lg font-bold text-white sm:col-span-2">Newsletter box</h2>
        <T id="newsletterTitle" label="Newsletter title" s={s} hint="Also editable per section in Homepage Manager." /><T id="newsletterText" label="Newsletter text" s={s} />
      </section>
      <section className="card space-y-4">
        <h2 className="font-serif text-lg font-bold text-white">Advertisement placement (articles)</h2>
        <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" name="adEnabled" defaultChecked={s.adEnabled === "true"} className="accent-pink" /> Show ad banner above and below article text</label>
        <ImageField label="Banner image" value={ad} onChange={setAd} /><input type="hidden" name="adImage" value={ad} />
        <div className="grid gap-4 sm:grid-cols-2"><T id="adLink" label="Banner link URL" s={s} /><T id="adLabel" label="Label" s={s} /></div>
      </section>
      <button className="btn-primary">Save settings</button>
    </ActionForm>
  );
}

export function SeoSettingsForm({ s }: { s: S }) {
  const [og, setOg] = useState(s.defaultOgImage);
  return (
    <ActionForm action={saveSettingsAction} className="max-w-3xl space-y-6">
      <input type="hidden" name="group" value="seo" />
      <section className="card space-y-4">
        <T id="titleTemplate" label="Title template" s={s} hint="Use %s where the page title should appear, e.g. “%s | My Magazine”." />
        <T id="defaultMetaDescription" label="Default meta description" s={s} area hint="Used on the homepage and as a fallback." />
        <ImageField label="Default Open Graph image" value={og} onChange={setOg} /><input type="hidden" name="defaultOgImage" value={og} />
      </section>
      <section className="card text-sm text-zinc-400">
        <p>Automatic: <a className="text-pink underline" href="/sitemap.xml" target="_blank">sitemap.xml</a> · <a className="text-pink underline" href="/robots.txt" target="_blank">robots.txt</a> · <a className="text-pink underline" href="/feed.xml" target="_blank">RSS feed</a>. Only published articles are included. Per-post and per-category SEO fields are in their editors.</p>
      </section>
      <button className="btn-primary">Save SEO settings</button>
    </ActionForm>
  );
}
