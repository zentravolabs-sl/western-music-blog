import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";

export function GenreCard({
  name,
  href,
  image,
}: {
  name: string;
  href: string;
  image?: string | null;
}) {
  return (
    <Link
      href={href}
      className="group relative isolate flex aspect-[16/10] w-full items-end overflow-hidden rounded-lg border border-white/[0.08] bg-coal transition duration-300 hover:border-pink/50"
    >
      <SmartImage
        src={image}
        alt={name}
        sizes="(min-width:1024px) 25vw, 50vw"
        className="transition duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10]/90 via-[#0B0C10]/25 to-transparent" />
      <div className="relative z-10 flex w-full items-center justify-between gap-2 p-3.5 sm:p-4">
        <span className="font-serif text-lg font-bold leading-none text-ivory sm:text-2xl">
          {name}
        </span>
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-pink/80 bg-[#0B0C10]/40 text-pink transition duration-200 group-hover:border-pink group-hover:bg-pink group-hover:text-white sm:h-8 sm:w-8"
          aria-hidden="true"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
