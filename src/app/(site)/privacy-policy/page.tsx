import type { Metadata } from "next";
import { StaticPage } from "@/components/site/StaticPage";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Privacy Policy", description: "How we collect, use and protect your information.", alternates: { canonical: "/privacy-policy" } };

export default async function Privacy() {
  const s = await getSettings();
  return (
    <StaticPage title="Privacy Policy" kicker="Legal">
      <p>This policy explains what information {s.siteName} collects and how it is used. It is a template and should be reviewed by legal counsel before launch.</p>
      <h2>Information we collect</h2>
      <ul><li>Email addresses you submit to our newsletter.</li><li>Name, email and message when you use our contact form.</li><li>Anonymous page view counts used to understand which stories readers enjoy. We do not store IP addresses with views.</li></ul>
      <h2>How we use it</h2>
      <p>We use your email to send the newsletter you asked for and to reply to your messages. We do not sell personal data.</p>
      <h2>Your choices</h2>
      <p>You can ask us to remove your data at any time by contacting <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>.</p>
      <h2>Cookies</h2>
      <p>Our admin area uses a secure session cookie. The public site uses no advertising cookies by default.</p>
    </StaticPage>
  );
}
