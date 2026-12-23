import { Search } from "lucide-react";
import { getNavigation, getSettings } from "@/lib/queries";
import { BrandLogo } from "./BrandLogo";
import { CategoryDropdown } from "./CategoryDropdown";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const [nav, s] = await Promise.all([getNavigation(), getSettings()]);
  const items = [
    ...nav.links.map((l) => ({ label: l.label, href: l.href, children: [] as { label: string; href: string }[] })),
    ...nav.categories.map((c) => ({
      label: c.name,
      href: c.href,
      children: c.children.map((x) => ({ label: x.name, href: x.href })),
    })),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-ink/95 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <BrandLogo siteName={s.siteName} />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {items.map((it) => (
            <CategoryDropdown key={it.href} item={it} />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <form action="/search" role="search" className="relative hidden lg:block">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist"
              aria-hidden="true"
            />
            <input
              name="q"
              type="search"
              aria-label="Search articles"
              placeholder="Search articles..."
              className="w-52 rounded-full border border-white/10 bg-coal py-2 pl-9 pr-4 text-[13px] text-ivory placeholder:text-zinc-500 outline-none transition focus:w-64 focus:border-pink/70"
            />
          </form>
          <MobileMenu items={items} />
        </div>
      </div>
    </header>
  );
}
