import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/site/StaticPage";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "About", description: "Who we are and why we write about western music.", alternates: { canonical: "/about" } };

export default async function About() {
  const s = await getSettings();
  return (
    <StaticPage title={`About ${s.siteName}`} kicker="Our story">
      <p>{s.siteDescription}</p>
      <h2>What we cover</h2>
      <p>We write about the sounds, scenes and stories of western music: breaking news, new releases, the culture around the records, and the history that explains how we got here. Every piece is written and edited by people who love listening.</p>
      <h2>How we work</h2>
      <p>We are independent. Our stories are chosen for their value to readers, not to labels or advertisers. Read our <Link href="/editorial-policy">editorial policy</Link> for the standards we hold ourselves to.</p>
      <h2>Get in touch</h2>
      <p>Tips, corrections and ideas are always welcome on our <Link href="/contact">contact page</Link>.</p>
    </StaticPage>
  );
}
