import { Breadcrumbs } from "@/components/Breadcrumbs";

export function StaticPage({ title, kicker, children }: { title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-12 sm:py-16">
      <Breadcrumbs items={[{ name: title }]} />
      {kicker && <p className="kicker mt-8">{kicker}</p>}
      <h1 className="mt-2 font-serif text-4xl font-black text-white sm:text-6xl">{title}</h1>
      <div className="article-body mt-8">{children}</div>
    </div>
  );
}
