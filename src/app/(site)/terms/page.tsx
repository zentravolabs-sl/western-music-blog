import type { Metadata } from "next";
import { StaticPage } from "@/components/site/StaticPage";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Terms & Conditions", description: "The terms for using this website.", alternates: { canonical: "/terms" } };

export default async function Terms() {
  const s = await getSettings();
  return (
    <StaticPage title="Terms & Conditions" kicker="Legal">
      <p>By using {s.siteName} you agree to these terms. This template should be reviewed by legal counsel before launch.</p>
      <h2>Use of content</h2>
      <p>All articles, images and graphics are protected by copyright. You may share links and short quotations with attribution, but may not republish full articles without permission.</p>
      <h2>Third-party links and embeds</h2>
      <p>Articles may link to or embed content from YouTube, Spotify and other services. Their own terms and privacy policies apply.</p>
      <h2>Disclaimer</h2>
      <p>Content is provided for information and entertainment. We make reasonable efforts to be accurate and correct errors promptly.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. Continued use of the site means you accept the updated terms.</p>
    </StaticPage>
  );
}
