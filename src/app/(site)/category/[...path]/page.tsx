import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ListingPage, pageNum } from "@/components/site/ListingPage";
import { GenreCard } from "@/components/site/GenreCard";
import { CultureFeature } from "@/components/site/CultureFeature";
import { SectionHeading } from "@/components/site/SectionHeading";
import { JsonLd } from "@/components/JsonLd";
import { categoryFilter, descendantIds, getSettings, listPosts, resolveCategoryPath } from "@/lib/queries";
import { abs } from "@/lib/utils";

export const revalidate = 60;
type Props = { params: Promise<{ path: string[] }>; searchParams: Promise<{ page?: string; sort?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const [r, s] = await Promise.all([resolveCategoryPath(path), getSettings()]);
  if (!r) return { title: "Category not found", robots: { index: false } };
  const c = r.node;
  const title = c.seoTitle || `${c.name} — Stories & News`;
  const desc = c.seoDescription || c.description || `Read the latest ${c.name} stories.`;
  const img = c.image || s.defaultOgImage;
  return {
    title, description: desc,
    alternates: { canonical: `/category/${r.canonical}` },
    openGraph: { title, description: desc, type: "website", url: abs(`/category/${r.canonical}`), images: img ? [img] : undefined },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { path } = await params;
  const sp = await searchParams;
  const r = await resolveCategoryPath(path);
  if (!r) notFound();
  if (!r.matches) permanentRedirect(`/category/${r.canonical}`);
  const c = r.node;
  const page = pageNum(sp.page);
  const sort = sp.sort === "popular" ? "popular" : "latest";
  const { posts, total, pages } = await listPosts({ where: categoryFilter(await descendantIds(c.id)), sort, page });

  const base = `/category/${r.canonical}`;
  const crumbs = [] as { name: string; href?: string }[];
  const { getCategoryTree } = await import("@/lib/queries");
  const { map } = await getCategoryTree();
  const chain: string[] = [];
  let cur: typeof c | undefined = c;
  while (cur) { chain.unshift(cur.id); cur = cur.parentId ? map.get(cur.parentId) : undefined; }
  chain.forEach((id, i) => {
    const n = map.get(id)!;
    crumbs.push({ name: n.name, href: i < chain.length - 1 ? `/category/${n.path.join("/")}` : undefined });
  });

  const hasVisualChildren = c.children.some((k) => !!k.image);
  const featured = page === 1 && posts.length >= 2 ? posts[0] : null;
  const gridPosts = featured ? posts.slice(1) : posts;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: c.name, description: c.description, url: abs(base) }} />
      <ListingPage
        title={c.name} kicker={c.parentId ? map.get(c.parentId)?.name : "Category"} description={c.description} image={c.image}
        crumbs={crumbs} posts={gridPosts} total={total} page={page} pages={pages} basePath={base}
        params={{ sort: sort === "popular" ? "popular" : undefined }}
        subcategories={!hasVisualChildren ? c.children.map((k) => ({ label: k.name, href: `/category/${k.path.join("/")}` })) : undefined}
        sorts={[{ label: "Latest", href: base, active: sort === "latest" }, { label: "Most popular", href: `${base}?sort=popular`, active: sort === "popular" }]}
      >
        {hasVisualChildren && (
          <section className="mb-12">
            <SectionHeading title={`Explore ${c.name}`} />
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {c.children.map((k) => (
                <GenreCard key={k.id} name={k.name} href={`/category/${k.path.join("/")}`} image={k.image} />
              ))}
            </div>
          </section>
        )}
        {featured && (
          <section className="mb-12">
            <SectionHeading title="Featured Story" />
            <CultureFeature post={featured} />
          </section>
        )}
      </ListingPage>
    </>
  );
}
