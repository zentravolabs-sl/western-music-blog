import Link from "next/link";
import { getFooterGenres, getSettings } from "@/lib/queries";
import { BrandLogo } from "./BrandLogo";

function SocialIcon({ kind }: { kind: "twitter" | "instagram" | "youtube" | "spotify" }) {
  if (kind === "twitter") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (kind === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (kind === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M12 0a12 12 0 1 0 12 12A12 12 0 0 0 12 0zm5.5 17.3a.75.75 0 0 1-1 .25c-2.8-1.7-6.3-2.1-10.4-1.15a.75.75 0 0 1-.33-1.46c4.5-1 8.4-.6 11.5 1.3a.75.75 0 0 1 .23 1.06zm1.45-3.25a.94.94 0 0 1-1.3.3c-3.2-1.95-8-2.55-11.8-1.4a.94.94 0 0 1-.55-1.8c4.3-1.3 9.6-.65 13.3 1.6a.94.94 0 0 1 .35 1.3zm.13-3.4C15.25 8.4 8.9 8.18 5.25 9.3a1.12 1.12 0 1 1-.65-2.15c4.2-1.28 11.2-1.03 15.6 1.58a1.12 1.12 0 0 1-1.12 1.92z" />
    </svg>
  );
}

export async function Footer() {
  const [s, genreData] = await Promise.all([getSettings(), getFooterGenres(5)]);
  const configuredSocials = [
    { kind: "twitter" as const, label: "X / Twitter", url: s.twitter },
    { kind: "instagram" as const, label: "Instagram", url: s.instagram },
    { kind: "youtube" as const, label: "YouTube", url: s.youtube },
    { kind: "spotify" as const, label: "Spotify", url: s.spotify },
  ];
  const hasSocial = configuredSocials.some((x) => x.url);

  return (
    <footer className="mt-16 border-t border-white/[0.08] bg-[#0B0C10]">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.95fr_0.9fr_1fr]">
        {/* Brand column */}
        <div>
          <BrandLogo siteName={s.siteName} />
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-mist">
            {s.siteDescription}
          </p>
          <ul className="mt-4 flex items-center gap-2.5">
            {(hasSocial ? configuredSocials.filter((x) => x.url) : configuredSocials).map((item) => (
              <li key={item.kind}>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-coal text-mist transition hover:border-pink hover:text-ivory"
                  >
                    <SocialIcon kind={item.kind} />
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    aria-label={item.label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-coal text-mist transition hover:border-pink hover:text-ivory"
                  >
                    <SocialIcon kind={item.kind} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Music Genres */}
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-ivory">Music Genres</h3>
          <ul className="mt-3.5 space-y-2 text-xs">
            {genreData.genres.map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="text-mist transition hover:text-pink">
                  {g.name}
                </Link>
              </li>
            ))}
            {genreData.hasMore && (
              <li>
                <Link href={genreData.parentHref} className="font-medium text-mist transition hover:text-pink">
                  … More
                </Link>
              </li>
            )}
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-ivory">Quick Links</h3>
          <ul className="mt-3.5 space-y-2 text-xs">
            {[
              ["About Us", "/about"],
              ["Contact", "/contact"],
              ["Privacy Policy", "/privacy-policy"],
              ["Terms & Conditions", "/terms"],
              ["Editorial Policy", "/editorial-policy"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-mist transition hover:text-pink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Explore More */}
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-ivory">Explore More</h3>
          <ul className="mt-3.5 space-y-2 text-xs">
            {[
              ["News", "/news"],
              ["New Releases", "/category/new-releases"],
              ["Culture", "/category/music-culture"],
              ["Playlists", "/category/playlists"],
              ["Search", "/search"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-mist transition hover:text-pink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Tagline & copyright */}
        <div className="flex flex-col justify-center lg:border-l lg:border-pink/30 lg:pl-8">
          <p className="font-serif text-lg font-bold italic text-ivory">Music Never Stops</p>
          <p className="mt-2.5 text-[11px] text-zinc-500">
            © {new Date().getFullYear()} {s.siteName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
