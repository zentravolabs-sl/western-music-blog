import Link from "next/link";
import { Calendar } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";
import { formatDate } from "@/lib/utils";
import type { PostCardData } from "@/lib/queries";

export function FeaturedArticleRow({ post }: { post: PostCardData }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group relative flex items-start gap-3.5 py-4 first:pt-2 last:pb-0">
      <div className="relative aspect-[16/10] w-[118px] shrink-0 overflow-hidden rounded-md bg-charcoal sm:w-[132px]">
        <SmartImage
          src={post.featuredImage}
          alt={post.imageAlt || post.title}
          sizes="132px"
          className="transition duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-serif text-[15px] font-bold leading-snug text-ivory transition group-hover:text-pink sm:text-base">
          <Link href={href} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-mist">
          <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{formatDate(post.publishedAt)}</span>
        </p>
      </div>
    </article>
  );
}
