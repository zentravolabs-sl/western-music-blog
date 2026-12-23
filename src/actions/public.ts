"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { cleanText } from "@/lib/sanitize";
import type { ActionResult } from "@/lib/action";

const emailSchema = z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200);

export async function subscribeAction(formData: FormData): Promise<ActionResult> {
  if (formData.get("website")) return { ok: true, message: "Thanks for subscribing!" }; // honeypot
  if (!(await rateLimit("newsletter", 5, 600))) return { ok: false, error: "Too many attempts. Please try again later." };
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  await db.newsletterSubscriber.upsert({
    where: { email: parsed.data },
    update: { active: true },
    create: { email: parsed.data },
  });
  return { ok: true, message: "You're on the list. Welcome!" };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: emailSchema,
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

export async function contactAction(formData: FormData): Promise<ActionResult> {
  if (formData.get("website")) return { ok: true, message: "Message sent." };
  if (!(await rateLimit("contact", 3, 600))) return { ok: false, error: "Too many messages. Please try again later." };
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  await db.contactMessage.create({ data: { name: cleanText(d.name), email: d.email, message: cleanText(d.message) } });
  return { ok: true, message: "Thanks, your message has been sent." };
}
