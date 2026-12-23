"use client";

import { ActionForm } from "./ActionForm";
import { subscribeAction } from "@/actions/public";

export function NewsletterForm({ compact, inline }: { compact?: boolean; inline?: boolean }) {
  if (inline) {
    return (
      <ActionForm
        action={subscribeAction}
        resetOnSuccess
        className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:border sm:border-white/15 sm:bg-[#0B0C10]/80 sm:p-1"
      >
        <label htmlFor="nl-banner" className="sr-only">Email address</label>
        <input
          id="nl-banner"
          name="email"
          type="email"
          required
          placeholder="Enter your email address"
          className="w-full rounded-full border border-white/15 bg-[#0B0C10]/85 px-4 py-2.5 text-sm text-ivory placeholder:text-zinc-400 outline-none transition focus:border-pink sm:border-0 sm:bg-transparent sm:py-2"
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button className="btn-primary shrink-0 !rounded-full !px-6 !py-2.5 !text-xs sm:!py-2 sm:!text-sm">
          Subscribe
        </button>
      </ActionForm>
    );
  }

  return (
    <ActionForm
      action={subscribeAction}
      resetOnSuccess
      className={compact ? "flex w-full gap-2" : "mx-auto flex w-full max-w-lg flex-col gap-3 sm:flex-row"}
    >
      <label htmlFor={compact ? "nl-footer" : "nl-main"} className="sr-only">Email address</label>
      <input
        id={compact ? "nl-footer" : "nl-main"}
        name="email"
        type="email"
        required
        placeholder="Enter your email address"
        className="input !rounded-full !py-2.5"
      />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button className="btn-primary shrink-0">Subscribe</button>
    </ActionForm>
  );
}
