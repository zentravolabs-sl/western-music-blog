import type { Metadata } from "next";
import { getHomepage, getSettings } from "@/lib/queries";
import { HomeSectionView } from "@/components/site/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { absolute: `${s.siteName} — ${s.tagline}` },
    description: s.defaultMetaDescription || s.siteDescription,
    alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title: s.siteName, description: s.siteDescription, type: "website", url: SITE_URL, images: s.defaultOgImage ? [s.defaultOgImage] : undefined },
    twitter: { card: "summary_large_image" },
  };
}

export default async function HomePage() {
  const [sections, s] = await Promise.all([getHomepage(), getSettings()]);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: s.siteName, url: SITE_URL, potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={q}`, "query-input": "required name=q" } }} />
      {sections.length === 0 ? (
        <div className="container-x py-32 text-center"><h1 className="section-title">Coming soon</h1><p className="mt-3 text-zinc-400">Publish your first story from the admin panel.</p></div>
      ) : (
        sections.map((sec, i) => <HomeSectionView key={sec.key} s={sec} first={i === 0} />)
      )}
    </>
  );
}
