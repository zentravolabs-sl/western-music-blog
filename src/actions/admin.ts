"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { canPublish, requireUser, type Role } from "@/lib/session";
import { cleanText, sanitizeContent } from "@/lib/sanitize";
import { readingTime, slugify } from "@/lib/utils";
import type { ActionResult } from "@/lib/action";

const refresh = () => revalidatePath("/", "layout");
const fail = (e: unknown): ActionResult => ({ ok: false, error: e instanceof Error ? e.message : "Something went wrong" });
const zerr = (e: z.ZodError) => ({ ok: false as const, error: e.issues.map((i) => i.message).join(" · ") });
const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const optStr = (max: number) => z.preprocess(emptyToNull, z.string().trim().max(max).nullish());
const optUrl = z.preprocess(emptyToNull, z.string().trim().max(1000).refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Must be a valid URL").nullish());
const MGMT: Role[] = ["ADMIN", "EDITOR"];

/* ============================== POSTS ============================== */
const postSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().max(500).default(""),
  content: z.string().max(500_000).default(""),
  featuredImage: optUrl,
  imageAlt: optStr(200),
  primaryCategoryId: z.preprocess(emptyToNull, z.string().nullish()),
  categoryIds: z.array(z.string()).max(30).default([]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  seoTitle: optStr(120),
  metaDescription: optStr(320),
  focusKeyword: optStr(100),
  canonicalUrl: optUrl,
  ogImage: optUrl,
  authorId: z.preprocess(emptyToNull, z.string().nullish()),
  publishedAt: z.preprocess(emptyToNull, z.string().nullish()),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]),
});
export type PostInput = z.input<typeof postSchema>;

export async function savePostAction(input: PostInput): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = postSchema.safeParse(input);
    if (!parsed.success) return zerr(parsed.error);
    const d = parsed.data;

    const existing = d.id ? await db.post.findUnique({ where: { id: d.id } }) : null;
    if (d.id && !existing) return { ok: false, error: "Post not found" };
    if (existing && !canPublish(user.role) && existing.authorId !== user.id) return { ok: false, error: "You can only edit your own posts." };

    // Role gate: authors may only save drafts.
    let status = d.status;
    if (!canPublish(user.role) && status !== "DRAFT") {
      if (existing && existing.status === status) {
        /* unchanged, allowed */
      } else return { ok: false, error: "Only editors and admins can publish, schedule or archive posts." };
    }

    const slug = slugify(d.slug || d.title);
    if (!slug) return { ok: false, error: "Slug cannot be empty" };
    const clash = await db.post.findFirst({ where: { slug, ...(d.id ? { id: { not: d.id } } : {}) }, select: { id: true } });
    if (clash) return { ok: false, error: `The slug "${slug}" is already used by another post. Please change it.` };

    // Dates & status
    let publishedAt: Date | null = d.publishedAt ? new Date(d.publishedAt) : null;
    if (publishedAt && isNaN(publishedAt.getTime())) return { ok: false, error: "Invalid publication date" };
    const now = new Date();
    if (status === "PUBLISHED") {
      if (!publishedAt) publishedAt = existing?.status === "PUBLISHED" && existing.publishedAt ? existing.publishedAt : now;
      if (publishedAt > now) status = "SCHEDULED";
    } else if (status === "SCHEDULED") {
      if (!publishedAt || publishedAt <= now) return { ok: false, error: "Choose a future date and time to schedule this post." };
    } else if (!publishedAt) {
      publishedAt = existing?.publishedAt ?? null;
    }

    if ((status === "PUBLISHED" || status === "SCHEDULED") && !d.primaryCategoryId) return { ok: false, error: "Select a primary category before publishing." };
    if ((status === "PUBLISHED" || status === "SCHEDULED") && cleanText(d.content).length < 1) return { ok: false, error: "Write some content before publishing." };

    const content = sanitizeContent(d.content);
    const catIds = [...new Set([...(d.primaryCategoryId ? [d.primaryCategoryId] : []), ...d.categoryIds])];
    const validCats = await db.category.findMany({ where: { id: { in: catIds } }, select: { id: true } });
    const catSet = new Set(validCats.map((c) => c.id));
    const primary = d.primaryCategoryId && catSet.has(d.primaryCategoryId) ? d.primaryCategoryId : null;

    const tagNames = [...new Map(d.tags.map((t) => [slugify(t), cleanText(t)])).entries()].filter(([s]) => s);
    const authorId = canPublish(user.role) && d.authorId ? d.authorId : existing?.authorId ?? user.id;

    const data = {
      title: cleanText(d.title), slug, excerpt: cleanText(d.excerpt), content,
      featuredImage: d.featuredImage || null, imageAlt: d.imageAlt ? cleanText(d.imageAlt) : null,
      primaryCategoryId: primary, seoTitle: d.seoTitle ? cleanText(d.seoTitle) : null,
      metaDescription: d.metaDescription ? cleanText(d.metaDescription) : null,
      focusKeyword: d.focusKeyword ? cleanText(d.focusKeyword) : null,
      canonicalUrl: d.canonicalUrl || null, ogImage: d.ogImage || null,
      authorId, status, publishedAt, readingTime: readingTime(content),
    };

    const id = await db.$transaction(async (tx) => {
      const tagRows = await Promise.all(
        tagNames.map(([s, name]) => tx.tag.upsert({ where: { slug: s }, update: {}, create: { name, slug: s } })),
      );
      const post = existing
        ? await tx.post.update({ where: { id: existing.id }, data })
        : await tx.post.create({ data });
      await tx.postCategory.deleteMany({ where: { postId: post.id } });
      await tx.postTag.deleteMany({ where: { postId: post.id } });
      if (catSet.size) await tx.postCategory.createMany({ data: [...catSet].map((categoryId) => ({ postId: post.id, categoryId })) });
      if (tagRows.length) await tx.postTag.createMany({ data: tagRows.map((t) => ({ postId: post.id, tagId: t.id })) });
      return post.id;
    });
    refresh();
    const msg = { DRAFT: "Draft saved", PUBLISHED: "Post published", SCHEDULED: "Post scheduled", ARCHIVED: "Post archived" }[status];
    return { ok: true, id, message: msg };
  } catch (e) {
    return fail(e);
  }
}

export async function setPostStatusAction(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED"): Promise<ActionResult> {
  try {
    const user = await requireUser(MGMT);
    const post = await db.post.findUnique({ where: { id } });
    if (!post) return { ok: false, error: "Post not found" };
    if (status === "PUBLISHED") {
      if (!post.primaryCategoryId) return { ok: false, error: "Select a primary category first (open the post to edit)." };
      await db.post.update({ where: { id }, data: { status, publishedAt: post.publishedAt && post.publishedAt <= new Date() && post.status !== "DRAFT" ? post.publishedAt : new Date() } });
    } else await db.post.update({ where: { id }, data: { status } });
    void user;
    refresh();
    return { ok: true, message: { PUBLISHED: "Published", DRAFT: "Moved to drafts", ARCHIVED: "Archived" }[status] };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    await db.post.delete({ where: { id } });
    refresh();
    return { ok: true, message: "Post deleted" };
  } catch (e) {
    return fail(e);
  }
}

export async function searchPostsAction(q: string): Promise<{ id: string; title: string }[]> {
  await requireUser(MGMT);
  return db.post.findMany({
    where: { status: { in: ["PUBLISHED", "SCHEDULED"] }, title: { contains: q.slice(0, 80), mode: "insensitive" } },
    select: { id: true, title: true }, orderBy: { publishedAt: "desc" }, take: 8,
  });
}

/* ============================ CATEGORIES ============================ */
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true";
const catSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  slug: z.string().trim().max(100).optional(),
  description: optStr(500),
  image: optUrl,
  parentId: z.preprocess(emptyToNull, z.string().nullish()),
  order: z.coerce.number().int().min(0).max(9999).default(0),
  seoTitle: optStr(120),
  seoDescription: optStr(320),
});

export async function saveCategoryAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const parsed = catSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return zerr(parsed.error);
    const d = parsed.data;
    const slug = slugify(d.slug || d.name);
    if (!slug) return { ok: false, error: "Invalid slug" };
    const clash = await db.category.findFirst({ where: { slug, ...(d.id ? { id: { not: d.id } } : {}) } });
    if (clash) return { ok: false, error: `Slug "${slug}" is already used by "${clash.name}".` };

    if (d.parentId) {
      const parent = await db.category.findUnique({ where: { id: d.parentId } });
      if (!parent) return { ok: false, error: "Parent category not found" };
      if (d.id) {
        // prevent cycles: walk up from the parent
        let cur: string | null = d.parentId;
        const seen = new Set<string>();
        while (cur && !seen.has(cur)) {
          if (cur === d.id) return { ok: false, error: "A category cannot be moved inside itself or its own subcategory." };
          seen.add(cur);
          cur = (await db.category.findUnique({ where: { id: cur }, select: { parentId: true } }))?.parentId ?? null;
        }
      }
    }
    const data = {
      name: cleanText(d.name), slug, description: d.description ? cleanText(d.description) : null, image: d.image || null,
      parentId: d.parentId || null, order: d.order, isActive: bool(fd.get("isActive")), showInNav: bool(fd.get("showInNav")),
      seoTitle: d.seoTitle ? cleanText(d.seoTitle) : null, seoDescription: d.seoDescription ? cleanText(d.seoDescription) : null,
    };
    const row = d.id ? await db.category.update({ where: { id: d.id }, data }) : await db.category.create({ data });
    refresh();
    return { ok: true, id: row.id, message: d.id ? "Category updated" : "Category created", redirect: "/admin/categories" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const cat = await db.category.findUnique({ where: { id } });
    if (!cat) return { ok: false, error: "Category not found" };
    await db.$transaction([
      db.category.updateMany({ where: { parentId: id }, data: { parentId: cat.parentId } }), // keep children
      db.category.delete({ where: { id } }),
    ]);
    refresh();
    return { ok: true, message: "Category deleted (subcategories moved up one level)" };
  } catch (e) {
    return fail(e);
  }
}

export async function moveCategoryAction(id: string, dir: "up" | "down"): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const cat = await db.category.findUnique({ where: { id } });
    if (!cat) return { ok: false, error: "Not found" };
    const sibs = await db.category.findMany({ where: { parentId: cat.parentId }, orderBy: [{ order: "asc" }, { name: "asc" }] });
    const i = sibs.findIndex((s) => s.id === id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= sibs.length) return { ok: true };
    [sibs[i], sibs[j]] = [sibs[j], sibs[i]];
    await db.$transaction(sibs.map((s, idx) => db.category.update({ where: { id: s.id }, data: { order: idx } })));
    refresh();
    return { ok: true, message: "Order updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function toggleCategoryAction(id: string, field: "isActive" | "showInNav"): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const c = await db.category.findUnique({ where: { id } });
    if (!c) return { ok: false, error: "Not found" };
    await db.category.update({ where: { id }, data: { [field]: !c[field] } });
    refresh();
    return { ok: true, message: "Updated" };
  } catch (e) {
    return fail(e);
  }
}

/* ================================ TAGS ================================ */
export async function saveTagAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const p = z.object({ id: z.string().optional(), name: z.string().trim().min(1, "Tag name is required").max(40) }).safeParse(Object.fromEntries(fd));
    if (!p.success) return zerr(p.error);
    const name = cleanText(p.data.name);
    const slug = slugify(name);
    if (!slug) return { ok: false, error: "Invalid tag name" };
    const clash = await db.tag.findFirst({ where: { slug, ...(p.data.id ? { id: { not: p.data.id } } : {}) } });
    if (clash) return { ok: false, error: "A tag with this name already exists." };
    if (p.data.id) await db.tag.update({ where: { id: p.data.id }, data: { name, slug } });
    else await db.tag.create({ data: { name, slug } });
    refresh();
    return { ok: true, message: p.data.id ? "Tag updated" : "Tag created" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteTagAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    await db.tag.delete({ where: { id } });
    refresh();
    return { ok: true, message: "Tag deleted" };
  } catch (e) {
    return fail(e);
  }
}

/* ================================ MEDIA ================================ */
export async function updateMediaAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const id = String(fd.get("id") || "");
    const alt = cleanText(String(fd.get("alt") || "")).slice(0, 200);
    await db.media.update({ where: { id }, data: { alt } });
    return { ok: true, message: "Alt text saved" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const m = await db.media.findUnique({ where: { id } });
    if (!m) return { ok: false, error: "Not found" };
    const { removeStoredFile } = await import("@/lib/storage");
    await removeStoredFile(m.url, m.publicId).catch(() => {});
    await db.media.delete({ where: { id } });
    revalidatePath("/admin/media");
    return { ok: true, message: "Image deleted" };
  } catch (e) {
    return fail(e);
  }
}

/* ============================= HOMEPAGE ============================= */
const sectionSchema = z.array(
  z.object({
    id: z.string(), title: z.string().trim().min(1, "Every section needs a title").max(100),
    subtitle: z.string().trim().max(160).default(""), enabled: z.boolean(),
    count: z.number().int().min(1).max(24), mode: z.enum(["AUTO", "MANUAL"]),
    postIds: z.array(z.string()).max(24), categoryId: z.string().nullable(),
  }),
);
export type SectionInput = z.input<typeof sectionSchema>[number];

export async function saveHomepageAction(sections: SectionInput[]): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const p = sectionSchema.safeParse(sections);
    if (!p.success) return zerr(p.error);
    await db.$transaction(
      p.data.map((s, i) =>
        db.homepageSection.update({
          where: { id: s.id },
          data: { title: cleanText(s.title), subtitle: cleanText(s.subtitle), enabled: s.enabled, count: s.count, mode: s.mode, postIds: s.postIds, categoryId: s.categoryId || null, order: i },
        }),
      ),
    );
    refresh();
    return { ok: true, message: "Homepage updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function addHomepageSectionAction(): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const last = await db.homepageSection.findFirst({ orderBy: { order: "desc" } });
    await db.homepageSection.create({
      data: { key: `custom-${Date.now()}`, type: "custom", title: "New Section", subtitle: "", count: 4, order: (last?.order ?? 0) + 1, enabled: false },
    });
    refresh();
    return { ok: true, message: "Section added (disabled until you enable it)" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteHomepageSectionAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const s = await db.homepageSection.findUnique({ where: { id } });
    if (!s || s.type !== "custom") return { ok: false, error: "Only custom sections can be deleted. Disable built-in sections instead." };
    await db.homepageSection.delete({ where: { id } });
    refresh();
    return { ok: true, message: "Section deleted" };
  } catch (e) {
    return fail(e);
  }
}

/* ============================ NAVIGATION ============================ */
export async function saveNavigationAction(
  links: { label: string; href: string }[], autoCategories: boolean, maxCategories: number,
): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const p = z.array(z.object({
      label: z.string().trim().min(1, "Each link needs a label").max(40),
      href: z.string().trim().max(300).refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Links must start with / or http(s)://"),
    })).max(12).safeParse(links);
    if (!p.success) return zerr(p.error);
    await upsertSettings({
      navLinks: JSON.stringify(p.data.map((l) => ({ label: cleanText(l.label), href: l.href }))),
      navAutoCategories: String(autoCategories),
      navMaxCategories: String(Math.min(12, Math.max(0, Math.round(maxCategories)))),
    });
    refresh();
    return { ok: true, message: "Navigation saved" };
  } catch (e) {
    return fail(e);
  }
}

/* ============================ SETTINGS ============================ */
const SETTING_GROUPS: Record<string, string[]> = {
  site: ["siteName", "tagline", "siteDescription", "contactEmail", "twitter", "instagram", "youtube", "spotify", "newsletterTitle", "newsletterText", "adEnabled", "adImage", "adLink", "adLabel"],
  seo: ["titleTemplate", "defaultMetaDescription", "defaultOgImage"],
};
const BOOL_KEYS = new Set(["adEnabled"]);

async function upsertSettings(values: Record<string, string>) {
  await db.$transaction(
    Object.entries(values).map(([key, value]) => db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } })),
  );
}

export async function saveSettingsAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    const group = String(fd.get("group"));
    const keys = SETTING_GROUPS[group];
    if (!keys) return { ok: false, error: "Unknown settings group" };
    const values: Record<string, string> = {};
    for (const k of keys) {
      values[k] = BOOL_KEYS.has(k) ? String(bool(fd.get(k))) : cleanText(String(fd.get(k) ?? "")).slice(0, 600);
    }
    if (values.siteName !== undefined && !values.siteName) return { ok: false, error: "Site name is required" };
    for (const k of ["twitter", "instagram", "youtube", "spotify", "adImage", "adLink", "defaultOgImage"]) {
      if (values[k] && !/^https?:\/\//.test(values[k]) && !values[k].startsWith("/")) return { ok: false, error: `${k} must be a full URL starting with https://` };
    }
    if (values.contactEmail && !z.string().email().safeParse(values.contactEmail).success) return { ok: false, error: "Contact email is not valid" };
    await upsertSettings(values);
    refresh();
    return { ok: true, message: "Settings saved" };
  } catch (e) {
    return fail(e);
  }
}

/* ============================ NEWSLETTER ============================ */
export async function deleteSubscriberAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    await db.newsletterSubscriber.delete({ where: { id } });
    revalidatePath("/admin/newsletter");
    return { ok: true, message: "Subscriber removed" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  try {
    await requireUser(MGMT);
    await db.contactMessage.delete({ where: { id } });
    revalidatePath("/admin/newsletter");
    return { ok: true, message: "Message deleted" };
  } catch (e) {
    return fail(e);
  }
}

/* ================================ USERS ================================ */
export async function createUserAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser(["ADMIN"]);
    const p = z.object({
      name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(),
      password: z.string().min(8, "Password must be at least 8 characters").max(100), role: z.enum(["ADMIN", "EDITOR", "AUTHOR"]),
    }).safeParse(Object.fromEntries(fd));
    if (!p.success) return zerr(p.error);
    if (await db.user.findUnique({ where: { email: p.data.email } })) return { ok: false, error: "A user with this email already exists." };
    const ctx = await auth.$context;
    const hash = await ctx.password.hash(p.data.password);
    const user = await db.user.create({
      data: { name: cleanText(p.data.name), email: p.data.email, emailVerified: true, role: p.data.role },
    });
    await db.account.create({
      data: { userId: user.id, accountId: user.id, providerId: "credential", password: hash },
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "User created" };
  } catch (e) {
    return fail(e);
  }
}

export async function updateUserRoleAction(id: string, role: Role): Promise<ActionResult> {
  try {
    const me = await requireUser(["ADMIN"]);
    if (me.id === id) return { ok: false, error: "You cannot change your own role." };
    if (!["ADMIN", "EDITOR", "AUTHOR"].includes(role)) return { ok: false, error: "Invalid role" };
    await db.user.update({ where: { id }, data: { role } });
    revalidatePath("/admin/users");
    return { ok: true, message: "Role updated" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteUserAction(id: string): Promise<ActionResult> {
  try {
    const me = await requireUser(["ADMIN"]);
    if (me.id === id) return { ok: false, error: "You cannot delete your own account." };
    await db.user.delete({ where: { id } });
    revalidatePath("/admin/users");
    return { ok: true, message: "User deleted (their posts are kept)" };
  } catch (e) {
    return fail(e);
  }
}
