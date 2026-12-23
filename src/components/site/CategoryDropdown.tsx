import Link from "next/link";
import { ChevronDown } from "lucide-react";

export type NavCategoryItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export function CategoryDropdown({ item }: { item: NavCategoryItem }) {
  const hasChildren = (item.children?.length ?? 0) > 0;
  return (
    <div className="group relative">
      <Link
        href={item.href}
        className="inline-flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[13px] font-medium text-ivory/90 transition hover:text-pink"
      >
        <span>{item.label}</span>
        {hasChildren && (
          <ChevronDown
            className="h-3.5 w-3.5 text-mist transition-transform duration-200 group-hover:rotate-180 group-hover:text-pink"
            aria-hidden="true"
          />
        )}
      </Link>
      {hasChildren && (
        <div className="invisible absolute left-0 top-full z-50 w-56 translate-y-1 pt-1.5 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
          <ul className="max-h-[70vh] overflow-y-auto rounded-lg border border-steel bg-coal p-1.5 shadow-2xl shadow-black/60">
            {item.children!.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="block rounded-md px-3 py-2 text-[13px] text-mist transition hover:bg-charcoal hover:text-ivory"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
