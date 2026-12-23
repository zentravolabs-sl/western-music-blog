import type { Metadata } from "next";
import { StaticPage } from "@/components/site/StaticPage";
import { ContactForm } from "@/components/site/ContactForm";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Contact", description: "Send us a tip, a correction or a hello.", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const s = await getSettings();
  return (
    <StaticPage title="Contact" kicker="Say hello">
      <p>Have a tip, a correction or an idea? Send us a message below{s.contactEmail && <> or email <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></>}.</p>
      <ContactForm />
    </StaticPage>
  );
}
