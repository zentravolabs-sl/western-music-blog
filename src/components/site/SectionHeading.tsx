import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  title,
  href,
  linkLabel = "View All",
  className = "",
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={`mb-5 flex items-center justify-between gap-4 ${className}`}>
      <h2 className="flex items-center gap-3 font-serif text-2xl font-bold tracking-tight text-ivory sm:text-[1.7rem]">
        <span className="inline-block h-6 w-[3px] shrink-0 rounded-full bg-pink" aria-hidden="true" />
        <span>{title}</span>
      </h2>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-pink transition hover:text-pink-soft sm:text-sm"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
