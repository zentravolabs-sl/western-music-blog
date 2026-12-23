import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { HeroFeature } from "./HeroFeature";
import { GenreCard } from "./GenreCard";
import { SectionHeading } from "./SectionHeading";
import { CultureFeature } from "./CultureFeature";
import { NewsletterBanner } from "./NewsletterBanner";
import type { HomeSection } from "@/lib/queries";

const wrap = "container-x pt-12 sm:pt-14";

export function HomeSectionView({ s, first }: { s: HomeSection; first: boolean }) {
  const posts = s.posts ?? [];
  switch (s.type) {
    case "hero":
      return <HeroFeature posts={posts} sideHeading={s.subtitle || "Also Featured"} />;

    case "genres":
      return (
        <section className={wrap}>
          <SectionHeading title={s.title} href={s.href} linkLabel="View All Genres" />
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {s.genres!.map((g) => (
              <GenreCard key={g.slug} name={g.name} href={g.href} image={g.image} />
            ))}
          </div>
        </section>
      );

    case "latest-news":
      return (
        <section className={wrap}>
          <SectionHeading title={s.title} href={s.href || "/news"} linkLabel="View All News" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      );

    case "culture":
      return (
        <section className={wrap}>
          <SectionHeading title={s.title} href={s.href} linkLabel="View All" />
          <CultureFeature post={posts[0]} />
          {posts.length > 1 && (
            <div className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(1).map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </section>
      );

    case "newsletter":
      return (
        <section className={wrap}>
          <NewsletterBanner title={s.title} subtitle={s.subtitle} />
        </section>
      );

    case "trending":
      return (
        <section className={wrap}>
          <SectionHeading title={s.title} href="/posts?sort=popular" linkLabel="View All" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      );

    case "popular":
      return (
        <section className={wrap}>
          <div className="rounded-xl border border-white/[0.08] bg-coal p-6 sm:p-8">
            <SectionHeading title={s.title} href="/posts?sort=popular" linkLabel="View All" />
            <ol className="grid gap-x-10 gap-y-5 md:grid-cols-2">
              {posts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-4">
                  <span className="w-10 shrink-0 font-serif text-4xl font-black text-pink">{i + 1}</span>
                  <div className="flex-1"><PostCard post={p} variant="compact" /></div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "decades":
      return (
        <section className={wrap}>
          <SectionHeading title={s.title} />
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {s.decades!.map((d) => (
              <Link
                key={d.slug}
                href={`/tag/${d.slug}`}
                className="group rounded-lg border border-white/[0.08] bg-coal p-5 transition hover:border-pink/60"
              >
                <p className="font-serif text-3xl font-black text-ivory transition group-hover:text-pink sm:text-4xl">{d.name}</p>
                <p className="mt-1.5 text-xs uppercase tracking-wider text-mist">
                  {d.count} {d.count === 1 ? "story" : "stories"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      );

    default:
      return (
        <section className={first ? "container-x pt-8" : wrap}>
          <SectionHeading title={s.title} href={s.href} linkLabel="View All" />
          <div className={`grid gap-7 sm:grid-cols-2 ${posts.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      );
  }
}
