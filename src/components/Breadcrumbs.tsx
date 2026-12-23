import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { abs } from "@/lib/utils";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-xs text-zinc-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {c.href && i < all.length - 1 ? <Link href={c.href} className="hover:text-pink">{c.name}</Link> : <span className="text-zinc-300" aria-current="page">{c.name}</span>}
              {i < all.length - 1 && <span aria-hidden>/</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, ...(c.href ? { item: abs(c.href) } : {}) })),
        }}
      />
    </>
  );
}
