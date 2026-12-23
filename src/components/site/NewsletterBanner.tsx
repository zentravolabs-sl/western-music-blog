import { Mail } from "lucide-react";
import { SmartImage } from "@/components/SmartImage";
import { NewsletterForm } from "@/components/NewsletterForm";

export function NewsletterBanner({
  title = "Join Our Newsletter",
  subtitle = "Get the latest music stories, news and more — straight to your inbox.",
}: {
  title?: string;
  subtitle?: string | null;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#5B35B5]/70 via-[#A335F5]/65 to-[#5B35B5]/70 p-[1px] shadow-lg shadow-black/40">
      <div className="relative isolate overflow-hidden rounded-[calc(0.75rem-1px)] bg-[#100C22]">
        <SmartImage
          src="/images/newsletter-bg.jpg"
          alt=""
          sizes="100vw"
          className="-z-30 object-[center_62%] opacity-90 brightness-[0.82] contrast-[1.18] saturate-[1.3]"
        />
        {/* Purple & magenta stage color wash */}
        <div
          className="absolute inset-0 -z-20 bg-gradient-to-r from-[#1A0D3D]/85 via-[#6E26C9]/45 to-[#1A0D3D]/85 mix-blend-color"
          aria-hidden="true"
        />
        {/* Soft center spotlight glow + dark side vignettes for text/form readability */}
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_48%_120%_at_52%_20%,rgba(163,53,245,0.48),rgba(255,22,139,0.16)_45%,transparent_75%),linear-gradient(90deg,rgba(14,10,30,0.92)_0%,rgba(18,12,38,0.48)_34%,rgba(18,12,38,0.22)_54%,rgba(14,10,30,0.68)_76%,rgba(14,10,30,0.92)_100%)]"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-5 px-5 py-7 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-8">
          <div className="flex items-start gap-4 sm:items-center">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-pink/60 bg-pink/10 text-pink">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-ivory sm:text-2xl">{title}</h2>
              <p className="mt-1 text-xs text-mist sm:text-sm">
                {subtitle || "Get the latest music stories, news and more — straight to your inbox."}
              </p>
            </div>
          </div>
          <div className="w-full lg:max-w-md">
            <NewsletterForm inline />
          </div>
        </div>
      </div>
    </div>
  );
}
