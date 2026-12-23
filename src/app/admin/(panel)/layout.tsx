import Link from "next/link";
import { requireUser } from "@/lib/session";
import { AdminNav, SignOutButton, type NavItem } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const items: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: "◧" },
    { href: "/admin/posts", label: "Posts", icon: "✎" },
    { href: "/admin/categories", label: "Categories", icon: "▤" },
    { href: "/admin/tags", label: "Tags", icon: "#" },
    { href: "/admin/media", label: "Media Library", icon: "▣" },
    ...(user.role !== "AUTHOR" ? [
      { href: "/admin/homepage", label: "Homepage Manager", icon: "⌂" },
      { href: "/admin/navigation", label: "Navigation Manager", icon: "☰" },
      { href: "/admin/newsletter", label: "Newsletter", icon: "✉" },
      { href: "/admin/seo", label: "SEO Settings", icon: "◎" },
      { href: "/admin/settings", label: "Website Settings", icon: "⚙" },
    ] : []),
    ...(user.role === "ADMIN" ? [{ href: "/admin/users", label: "Users", icon: "☺" }] : []),
  ];
  const side = (
    <>
      <Link href="/admin" className="mb-6 block px-3 font-serif text-xl font-black text-white">Studio<span className="text-pink">.</span></Link>
      <AdminNav items={items} />
      <div className="mt-8 space-y-3 border-t border-steel pt-4">
        <Link href="/" target="_blank" className="block px-3 text-sm text-zinc-400 hover:text-pink">View website ↗</Link>
        <div className="px-3 text-xs text-zinc-500"><p className="truncate text-zinc-300">{user.name}</p><p>{user.role}</p></div>
        <SignOutButton />
      </div>
    </>
  );
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-steel bg-coal p-4 lg:block"><div className="sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">{side}</div></aside>
      <details className="group sticky top-0 z-40 border-b border-steel bg-coal lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3"><span className="font-serif text-lg font-black text-white">Studio<span className="text-pink">.</span></span><span className="text-sm text-zinc-300">Menu ☰</span></summary>
        <div className="max-h-[80vh] overflow-y-auto border-t border-steel p-4">{side}</div>
      </details>
      <div className="min-w-0 flex-1 p-4 sm:p-8">{children}</div>
    </div>
  );
}
