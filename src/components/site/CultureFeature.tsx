import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";
import { categoryHref, type PostCardData } from "@/lib/queries";

export function CultureFeature({ post }: { post: PostCardData }) {
  const href = `/article/${post.slug}`;
  return (
    <article className="group relative grid overflow-hidden rounded-lg border border-white/[0.08] bg-coal lg:grid-cols-2">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal lg:aspect-auto lg:min-h-[290px]">
        <SmartImage
          src={post.featuredImage}
          alt={post.imageAlt || post.title}
          sizes="(min-width:1024px) 50vw, 100vw"
          className="transition duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        {post.primaryCategory && (
          <div>
            <Link href={categoryHref(post.primaryCategory)} className="badge relative z-20 hover:brightness-110">
              {post.primaryCategory.name}
            </Link>
          </div>
        )}
        <h3 className="mt-3.5 font-serif text-2xl font-bold leading-tight text-ivory transition group-hover:text-pink sm:text-4xl">
          <Link href={href} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className="mt-3 line-clamp-3 max-w-lg text-sm leading-relaxed text-mist sm:text-[15px]">
            {post.excerpt}
          </p>
        )}
        <div className="mt-5">
          <Link href={href} className="btn-outline-pink relative z-20">
            <span>Read More</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
