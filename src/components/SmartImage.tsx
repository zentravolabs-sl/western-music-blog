import Image from "next/image";
import { cn } from "@/lib/utils";

const OPTIMIZED = ["res.cloudinary.com", "images.unsplash.com"];

function optimizable(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return OPTIMIZED.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

export function SmartImage({
  src, alt, className, priority, sizes = "(min-width:1024px) 33vw, 100vw",
}: { src?: string | null; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  if (!src) {
    return <div className={cn("absolute inset-0 bg-gradient-to-br from-violet-deep/50 via-charcoal to-pink/30", className)} aria-hidden />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!optimizable(src)}
      className={cn("object-cover", className)}
    />
  );
}
