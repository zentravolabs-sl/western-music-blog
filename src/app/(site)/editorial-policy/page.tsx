import type { Metadata } from "next";
import { StaticPage } from "@/components/site/StaticPage";

export const metadata: Metadata = { title: "Editorial Policy", description: "The standards behind every story we publish.", alternates: { canonical: "/editorial-policy" } };

export default function EditorialPolicy() {
  return (
    <StaticPage title="Editorial Policy" kicker="Our standards">
      <h2>Independence</h2>
      <p>Editorial decisions are made by our editors. Advertising and partnerships never determine what we cover or how we cover it, and sponsored content is always clearly labelled.</p>
      <h2>Accuracy and corrections</h2>
      <p>We check facts, credit sources and link to original material where possible. If we get something wrong we correct it promptly and note the change on the article.</p>
      <h2>Originality</h2>
      <p>Our stories are written by humans. We credit images and quotations and do not republish others&apos; work without permission.</p>
      <h2>Opinion and criticism</h2>
      <p>Essays and opinion pieces reflect the views of their authors. We aim to be generous, curious and fair.</p>
    </StaticPage>
  );
}
