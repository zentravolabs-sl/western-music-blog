import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";
import { categoryHref, type PostCardData } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { FeaturedArticleRow } from "./FeaturedArticleRow";

export function HeroFeature({
  posts,
  sideHeading = "Also Featured",
}: {
  posts: PostCardData[];
  sideHeading?: string;
}) {
  if (!posts.length) return null;
  const [lead, ...rest] = posts;
  const leadHref = `/article/${lead.slug}`;

  return (
    <section className="container-x pt-5 sm:pt-6" aria-label="Featured stories">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,68fr)_minmax(0,32fr)] lg:gap-7">
        {/* Left 68%: Main Featured Story */}
        <article className="group relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-lg border border-white/[0.08] bg-coal sm:min-h-[440px] lg:min-h-[470px]">
          <SmartImage
            src={lead.featuredImage}
            alt={lead.imageAlt || lead.title}
            priority
            sizes="(min-width:1024px) 66vw, 100vw"
            className="transition duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/55 to-[#0B0C10]/10" />
          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            {lead.primaryCategory && (
              <Link href={categoryHref(lead.primaryCategory)} className="badge relative z-20 hover:brightness-110">
                {lead.primaryCategory.name}
              </Link>
            )}
            <h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-[1.1] tracking-tight text-ivory sm:text-5xl lg:text-[3.2rem]">
              <Link href={leadHref} className="after:absolute after:inset-0">
                {lead.title}
              </Link>
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist sm:text-[13px]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDate(lead.publishedAt)}
              </span>
              <span className="text-white/25" aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {lead.readingTime} min read
              </span>
            </div>
            {lead.excerpt && (
              <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-relaxed text-[#D8D6DC] sm:text-[15px]">
                {lead.excerpt}
              </p>
            )}
            <div className="mt-5">
              <Link href={leadHref} className="btn-outline-pink relative z-20">
                <span>Read More</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>

        {/* Right 32%: Also Featured */}
        {rest.length > 0 && (
          <aside className="flex flex-col">
            <h2 className="mb-3 flex items-center gap-2.5 font-serif text-2xl font-bold tracking-tight text-ivory">
              <span className="inline-block h-5 w-[3px] shrink-0 rounded-full bg-pink" aria-hidden="true" />
              <span>{sideHeading || "Also Featured"}</span>
            </h2>
            <div className="flex flex-1 flex-col divide-y divide-white/[0.08]">
              {rest.slice(0, 3).map((p) => (
                <FeaturedArticleRow key={p.id} post={p} />
              ))}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
