import "server-only";
import { headers } from "next/headers";

const buckets = new Map<string, { count: number; reset: number }>();

/** Simple in-memory fixed-window limiter. Use Redis/Upstash for multi-instance deployments. */
export async function rateLimit(name: string, max: number, windowSec: number): Promise<boolean> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "local").split(",")[0].trim();
  const key = `${name}:${ip}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowSec * 1000 });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return true;
  }
  b.count++;
  return b.count <= max;
}
