import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import { SmartImage } from "./SmartImage";
import { categoryHref, type PostCardData } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export function CategoryBadge({ cat }: { cat: PostCardData["primaryCategory"] }) {
  if (!cat) return null;
  return (
    <Link href={categoryHref(cat)} className="badge relative z-10 hover:brightness-110">
      {cat.name}
    </Link>
  );
}

export function PostCard({
  post,
  variant = "default",
  priority,
}: {
  post: PostCardData;
  variant?: "default" | "horizontal" | "compact" | "overlay" | "ranked";
  priority?: boolean;
  rank?: number;
}) {
  const href = `/article/${post.slug}`;

  if (variant === "overlay") {
    return (
      <article className="group relative isolate h-full min-h-[340px] overflow-hidden rounded-lg border border-white/[0.08] bg-coal">
        <SmartImage
          src={post.featuredImage}
          alt={post.imageAlt || post.title}
          priority={priority}
          sizes="(min-width:1024px) 50vw, 100vw"
          className="transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <CategoryBadge cat={post.primaryCategory} />
          <h2 className="mt-3 font-serif text-2xl font-bold leading-tight text-ivory sm:text-3xl">
            <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
          </h2>
          {post.excerpt && <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-[#D8D6DC]">{post.excerpt}</p>}
          <p className="mt-3 flex items-center gap-2 text-xs text-mist">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="text-white/25">|</span>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{post.readingTime} min read</span>
          </p>
        </div>
      </article>
    );
  }

  if (variant === "compact" || variant === "ranked") {
    return (
      <article className="group relative flex items-start gap-3.5">
        <div className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-md bg-charcoal">
          <SmartImage
            src={post.featuredImage}
            alt={post.imageAlt || post.title}
            sizes="112px"
            className="transition duration-500 ease-out group-hover:scale-105"
          />
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-ivory transition group-hover:text-pink sm:text-[15px]">
            <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-mist">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            <span>{formatDate(post.publishedAt)}</span>
          </p>
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group relative grid gap-4 sm:grid-cols-[240px_1fr] sm:gap-5">
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-charcoal">
          <SmartImage
            src={post.featuredImage}
            alt={post.imageAlt || post.title}
            sizes="(min-width:640px) 240px, 100vw"
            className="transition duration-500 ease-out group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col justify-center">
          <CategoryBadge cat={post.primaryCategory} />
          <h3 className="mt-2.5 font-serif text-xl font-bold leading-snug text-ivory transition group-hover:text-pink">
            <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-mist">{post.excerpt}</p>
          <p className="mt-2.5 flex items-center gap-2 text-xs text-mist">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="text-white/25">|</span>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{post.readingTime} min read</span>
          </p>
        </div>
      </article>
    );
  }

  /* Default editorial news card matching reference image */
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-charcoal">
        <SmartImage
          src={post.featuredImage}
          alt={post.imageAlt || post.title}
          priority={priority}
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          className="transition duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="mt-3.5">
        <h3 className="font-serif text-lg font-bold leading-snug text-ivory transition group-hover:text-pink sm:text-[1.2rem]">
          <Link href={href} className="after:absolute after:inset-0">{post.title}</Link>
        </h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-mist">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(post.publishedAt)}
          </span>
          <span className="text-white/25" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTime} min read
          </span>
        </p>
      </div>
    </article>
  );
}
