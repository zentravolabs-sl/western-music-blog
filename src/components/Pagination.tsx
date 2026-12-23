import Link from "next/link";

export function Pagination({ page, pages, basePath, params = {} }: { page: number; pages: number; basePath: string; params?: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v && sp.set(k, v));
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const cls = "flex h-10 min-w-10 items-center justify-center rounded-full border border-steel px-3 text-sm transition hover:border-pink hover:text-white";
  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={href(page - 1)} className={cls} rel="prev">← Prev</Link>}
      {nums.map((n, i) =>
        n === "…" ? <span key={i} className="px-1 text-zinc-600">…</span> : (
          <Link key={i} href={href(n)} aria-current={n === page ? "page" : undefined} className={`${cls} ${n === page ? "!border-transparent bg-accent-gradient text-white" : ""}`}>{n}</Link>
        ),
      )}
      {page < pages && <Link href={href(page + 1)} className={cls} rel="next">Next →</Link>}
    </nav>
  );
}
