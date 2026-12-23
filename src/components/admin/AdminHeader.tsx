import Link from "next/link";

export function AdminHeader({ title, desc, action }: { title: string; desc?: string; action?: { href: string; label: string } | React.ReactNode }) {
  const a = action as { href: string; label: string } | undefined;
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-serif text-3xl font-black text-white">{title}</h1>{desc && <p className="mt-1 text-sm text-zinc-500">{desc}</p>}</div>
      {a && typeof a === "object" && "href" in a ? <Link href={a.href} className="btn-primary">{a.label}</Link> : (action as React.ReactNode)}
    </div>
  );
}
