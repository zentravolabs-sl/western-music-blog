"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export type NavItem = { href: string; label: string; icon: string };

export function AdminNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="space-y-1">
      {items.map((it) => {
        const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-accent-gradient text-white shadow" : "text-zinc-400 hover:bg-charcoal hover:text-white"}`}>
            <span aria-hidden className="w-5 text-center">{it.icon}</span>{it.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button className="btn-ghost btn-sm w-full" onClick={async () => { await authClient.signOut(); router.push("/admin/login"); router.refresh(); }}>
      Sign out
    </button>
  );
}
