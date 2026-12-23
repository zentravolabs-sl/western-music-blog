"use client";

import { ActionForm } from "@/components/ActionForm";
import { contactAction } from "@/actions/public";

export function ContactForm() {
  return (
    <ActionForm action={contactAction} resetOnSuccess className="not-prose mt-8 space-y-4">
      <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" name="name" required minLength={2} maxLength={100} className="input" /></div>
      <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" required className="input" /></div>
      <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" required minLength={10} maxLength={3000} rows={6} className="input" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button className="btn-primary">Send message</button>
    </ActionForm>
  );
}
