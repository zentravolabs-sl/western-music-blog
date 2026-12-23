"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";

type Item = { label: string; href: string; children?: { label: string; href: string }[] };

export function MobileMenu({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="flex items-center gap-2 lg:hidden">
      <button
        type="button"
        aria-label={searchOpen ? "Close search" : "Open search"}
        aria-expanded={searchOpen}
        onClick={() => { setSearchOpen(!searchOpen); setOpen(false); }}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-coal text-ivory transition hover:border-pink hover:text-pink"
      >
        {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
      </button>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => { setOpen(!open); setSearchOpen(false); }}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-coal text-ivory transition hover:border-pink hover:text-pink"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {searchOpen && (
        <div className="fixed inset-x-0 top-16 z-40 border-b border-steel bg-ink/95 px-4 py-3 backdrop-blur-lg">
          <form action="/search" role="search" className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden="true" />
            <input
              name="q"
              type="search"
              autoFocus
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full rounded-full border border-white/15 bg-coal py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-zinc-500 outline-none focus:border-pink"
            />
          </form>
        </div>
      )}

      {open && (
        <div className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-ink px-5 py-6">
          <form action="/search" role="search" className="relative mb-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden="true" />
            <input
              name="q"
              type="search"
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full rounded-full border border-white/15 bg-coal py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-zinc-500 outline-none focus:border-pink"
            />
          </form>
          <ul className="divide-y divide-white/[0.08]">
            {items.map((it) => (
              <li key={it.href} className="py-2">
                <Link href={it.href} className="block py-2 font-serif text-xl font-bold text-ivory hover:text-pink">
                  {it.label}
                </Link>
                {it.children?.length ? (
                  <ul className="mb-2 mt-1 flex flex-wrap gap-2">
                    {it.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          className="inline-block rounded-full border border-steel bg-coal px-3 py-1 text-xs text-mist hover:border-pink hover:text-ivory"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
