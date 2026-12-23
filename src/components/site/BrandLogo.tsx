import Link from "next/link";

export function BrandLogo({ siteName = "Vinyl & Voltage", size = "md" }: { siteName?: string; size?: "md" | "lg" }) {
  const parts = siteName.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : "";
  const first = parts.join(" ");
  const iconCls = size === "lg" ? "h-6 w-8" : "h-5 w-7";
  const textCls = size === "lg" ? "text-2xl sm:text-[1.7rem]" : "text-xl sm:text-[1.45rem]";

  return (
    <Link href="/" className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
      <svg
        viewBox="0 0 36 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconCls} text-pink transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        <path
          d="M1 12H5.5L8.5 7L12 18L16 3L20.5 21L24 9L27 15.5L29.5 12H35"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`font-serif font-bold tracking-tight ${textCls}`}>
        {first ? (
          <>
            <span className="text-ivory">{first} </span>
            <span className="text-pink">{last}</span>
          </>
        ) : (
          <span className="text-ivory">{siteName}</span>
        )}
      </span>
    </Link>
  );
}
