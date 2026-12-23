import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { SmartImage } from "@/components/SmartImage";
import { ViewTracker } from "@/components/site/ViewTracker";
import { sanitizeContent } from "@/lib/sanitize";
import { abs, formatDate } from "@/lib/utils";
import { categoryHref, type ArticleData, type PostCardData } from "@/lib/queries";

type Nav = { title: string; slug: string } | null;

function AdSlot({ s, position }: { s: Record<string, string>; position: string }) {
  if (s.adEnabled !== "true" || !s.adImage) return null;
  const img = <img src={s.adImage} alt={s.adLabel || "Advertisement"} loading="lazy" className="mx-auto max-h-32 w-full rounded-lg object-cover" />;
  return (
    <aside aria-label="Advertisement" data-ad={position} className="my-10 text-center">
      <p className="mb-1 text-[10px] uppercase tracking-widest text-zinc-600">{s.adLabel || "Advertisement"}</p>
      {s.adLink ? <a href={s.adLink} target="_blank" rel="sponsored noopener noreferrer">{img}</a> : img}
    </aside>
  );
}

export function ArticleView({
  post, related = [], prev = null, next = null, settings, preview,
}: { post: ArticleData; related?: PostCardData[]; prev?: Nav; next?: Nav; settings: Record<string, string>; preview?: boolean }) {
  const url = abs(`/article/${post.slug}`);
  const cat = post.primaryCategory;
  const chain: { name: string; slug: string }[] = [];
  let cur: any = cat;
  while (cur) { chain.unshift({ name: cur.name, slug: cur.slug }); cur = cur.parent; }
  const crumbs = [
    ...chain.map((c, i) => ({ name: c.name, href: `/category/${chain.slice(0, i + 1).map((x) => x.slug).join("/")}` })),
    { name: post.title },
  ];
  const html = sanitizeContent(post.content);
  const published = post.publishedAt ?? post.createdAt;
  const share = [
    ["X", `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
    ["Email", `mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(url)}`],
  ];
  const wordCount = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

  return (
    <article>
      {!preview && (
        <JsonLd
          data={{
            "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.metaDescription || post.excerpt,
            image: [post.ogImage || post.featuredImage].filter(Boolean), datePublished: published.toISOString(), dateModified: post.updatedAt.toISOString(),
            author: { "@type": "Person", name: post.author?.name || settings.siteName }, wordCount,
            publisher: { "@type": "Organization", name: settings.siteName }, mainEntityOfPage: url,
            articleSection: cat?.name, keywords: post.tags.map((t) => t.tag.name).join(", "),
          }}
        />
      )}
      {!preview && <ViewTracker slug={post.slug} />}

      <header className="container-x max-w-4xl pt-8 sm:pt-12">
        <Breadcrumbs items={crumbs} />
        {cat && <Link href={categoryHref(cat)} className="badge mt-6">{cat.name}</Link>}
        <h1 className="mt-4 font-serif text-4xl font-black leading-[1.1] text-white sm:text-6xl">{post.title}</h1>
        {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-zinc-400">{post.excerpt}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
          <span className="font-semibold text-zinc-200">By {post.author?.name || settings.siteName}</span>
          <time dateTime={published.toISOString()}>{formatDate(published)}</time>
          {post.updatedAt.getTime() - published.getTime() > 86400000 && <span>Updated {formatDate(post.updatedAt)}</span>}
          <span>{post.readingTime} min read</span>
        </div>
      </header>

      {post.featuredImage && (
        <figure className="container-x mt-8 max-w-6xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-charcoal">
            <SmartImage src={post.featuredImage} alt={post.imageAlt || post.title} priority sizes="(min-width:1280px) 1150px, 100vw" />
          </div>
        </figure>
      )}

      <div className="container-x mt-10 grid max-w-6xl gap-10 lg:grid-cols-[64px_minmax(0,1fr)]">
        <aside aria-label="Share" className="lg:sticky lg:top-24 lg:self-start">
          <p className="label hidden lg:block">Share</p>
          <ul className="flex gap-2 lg:flex-col">
            {share.map(([n, h]) => (
              <li key={n}><a href={h} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center justify-center rounded-full border border-steel px-3 text-xs font-semibold text-zinc-300 transition hover:border-pink hover:text-white lg:w-12 lg:px-0" aria-label={`Share on ${n}`}>{n === "Email" ? "✉" : n.slice(0, 2)}</a></li>
            ))}
          </ul>
        </aside>
        <div className="mx-auto w-full max-w-3xl">
          <AdSlot s={settings} position="top" />
          <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
          {post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map(({ tag }) => (
                <li key={tag.id}><Link href={`/tag/${tag.slug}`} className="rounded-full border border-steel px-3.5 py-1.5 text-sm text-zinc-300 hover:border-pink hover:text-white">#{tag.name}</Link></li>
              ))}
            </ul>
          )}
          <AdSlot s={settings} position="bottom" />
        </div>
      </div>

      {(prev || next) && (
        <nav aria-label="More articles" className="container-x mt-16 grid max-w-6xl gap-4 sm:grid-cols-2">
          {prev ? (
            <Link href={`/article/${prev.slug}`} className="group rounded-2xl border border-steel p-5 transition hover:border-pink">
              <p className="kicker">← Previous</p><p className="mt-1 font-serif text-lg font-bold text-white group-hover:text-pink">{prev.title}</p>
            </Link>
          ) : <span />}
          {next && (
            <Link href={`/article/${next.slug}`} className="group rounded-2xl border border-steel p-5 text-right transition hover:border-pink">
              <p className="kicker">Next →</p><p className="mt-1 font-serif text-lg font-bold text-white group-hover:text-pink">{next.title}</p>
            </Link>
          )}
        </nav>
      )}

      {related.length > 0 && (
        <section className="container-x mt-20 max-w-6xl" aria-label="Related stories">
          <h2 className="section-title mb-8">Keep Reading</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </section>
      )}
    </article>
  );
}
