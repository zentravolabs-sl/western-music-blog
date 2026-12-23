import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "./db";

/* ---------------- visibility ---------------- */
/** Public posts: published, or scheduled with a date that has passed. */
export const publicWhere = (): Prisma.PostWhereInput => ({
  status: { in: ["PUBLISHED", "SCHEDULED"] },
  publishedAt: { lte: new Date() },
});

export const cardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  imageAlt: true,
  publishedAt: true,
  readingTime: true,
  viewCount: true,
  primaryCategory: {
    select: { id: true, name: true, slug: true, parent: { select: { slug: true } } },
  },
  author: { select: { name: true } },
} satisfies Prisma.PostSelect;

export type PostCardData = Prisma.PostGetPayload<{ select: typeof cardSelect }>;

export const categoryHref = (c: { slug: string; parent?: { slug: string } | null }) =>
  c.parent ? `/category/${c.parent.slug}/${c.slug}` : `/category/${c.slug}`;

/* ---------------- settings ---------------- */
export const DEFAULT_SETTINGS: Record<string, string> = {
  siteName: "Vinyl & Voltage",
  tagline: "Music Never Stops.",
  siteDescription: "Your ultimate destination for Western music news, culture and more.",
  contactEmail: "hello@vinylandvoltage.example",
  twitter: "",
  instagram: "",
  youtube: "",
  spotify: "",
  defaultOgImage: "",
  titleTemplate: "%s | Vinyl & Voltage",
  defaultMetaDescription: "",
  adEnabled: "false",
  adImage: "",
  adLink: "",
  adLabel: "Advertisement",
  navLinks: JSON.stringify([
    { label: "Home", href: "/" },
    { label: "News", href: "/news" },
    { label: "All Stories", href: "/posts" },
  ]),
  navAutoCategories: "true",
  navMaxCategories: "6",
  newsletterTitle: "Never miss a track",
  newsletterText: "A weekly letter of the stories, releases and history worth your time. No spam.",
};

export const getSettings = cache(async () => {
  const rows = await db.siteSetting.findMany();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) s[r.key] = r.value;
  return s;
});

/* ---------------- categories ---------------- */
export type CategoryNode = Prisma.CategoryGetPayload<object> & { children: CategoryNode[]; path: string[] };

export const getCategoryTree = cache(async (includeInactive = false) => {
  const all = await db.category.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  const map = new Map<string, CategoryNode>();
  all.forEach((c) => map.set(c.id, { ...c, children: [], path: [] }));
  const roots: CategoryNode[] = [];
  map.forEach((n) => {
    const parent = n.parentId ? map.get(n.parentId) : null;
    if (parent) parent.children.push(n);
    else if (!n.parentId) roots.push(n);
  });
  const assign = (n: CategoryNode, prefix: string[]) => {
    n.path = [...prefix, n.slug];
    n.children.forEach((c) => assign(c, n.path));
  };
  roots.forEach((r) => assign(r, []));
  return { roots, map, all: [...map.values()] };
});

export async function descendantIds(id: string): Promise<string[]> {
  const { map } = await getCategoryTree(true);
  const out: string[] = [];
  const walk = (n?: CategoryNode) => {
    if (!n) return;
    out.push(n.id);
    n.children.forEach(walk);
  };
  walk(map.get(id));
  return out.length ? out : [id];
}

export async function resolveCategoryPath(segments: string[]) {
  const { map, all } = await getCategoryTree(false);
  const last = segments[segments.length - 1];
  const node = all.find((c) => c.slug === last);
  if (!node) return null;
  const canonical = node.path.join("/");
  void map;
  return { node, canonical, matches: canonical === segments.join("/") };
}

/* ---------------- post listing ---------------- */
export const PER_PAGE = 12;

export async function listPosts(opts: {
  where?: Prisma.PostWhereInput;
  sort?: "latest" | "popular";
  page?: number;
  perPage?: number;
}) {
  const perPage = opts.perPage ?? PER_PAGE;
  const page = Math.max(1, opts.page ?? 1);
  const where: Prisma.PostWhereInput = { AND: [publicWhere(), opts.where ?? {}] };
  const [posts, total] = await Promise.all([
    db.post.findMany({
      where,
      select: cardSelect,
      orderBy: opts.sort === "popular" ? [{ viewCount: "desc" }, { publishedAt: "desc" }] : { publishedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.post.count({ where }),
  ]);
  return { posts, total, page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function postsInCategory(categoryId: string, take: number): Promise<PostCardData[]> {
  const ids = await descendantIds(categoryId);
  return db.post.findMany({
    where: { AND: [publicWhere(), { categories: { some: { categoryId: { in: ids } } } }] },
    select: cardSelect,
    orderBy: { publishedAt: "desc" },
    take,
  });
}

export function categoryFilter(ids: string[]): Prisma.PostWhereInput {
  return { categories: { some: { categoryId: { in: ids } } } };
}

export function searchWhere(q: string): Prisma.PostWhereInput {
  const terms = q.split(/\s+/).filter(Boolean).slice(0, 6);
  return {
    AND: terms.map((t) => ({
      OR: [
        { title: { contains: t, mode: "insensitive" } },
        { excerpt: { contains: t, mode: "insensitive" } },
        { content: { contains: t, mode: "insensitive" } },
        { categories: { some: { category: { name: { contains: t, mode: "insensitive" } } } } },
        { tags: { some: { tag: { name: { contains: t, mode: "insensitive" } } } } },
      ] as Prisma.PostWhereInput[],
    })),
  };
}

/* ---------------- single article ---------------- */
export async function getArticle(slug: string, opts: { preview?: boolean } = {}) {
  return db.post.findFirst({
    where: opts.preview ? { slug } : { AND: [{ slug }, publicWhere()] },
    include: {
      author: { select: { name: true } },
      primaryCategory: { include: { parent: { include: { parent: true } } } },
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });
}
export type ArticleData = NonNullable<Awaited<ReturnType<typeof getArticle>>>;

export async function getRelated(post: { id: string; primaryCategoryId: string | null; tags: { tagId: string }[] }, take = 3) {
  const tagIds = post.tags.map((t) => t.tagId);
  const or: Prisma.PostWhereInput[] = [];
  if (post.primaryCategoryId) or.push({ categories: { some: { categoryId: post.primaryCategoryId } } });
  if (tagIds.length) or.push({ tags: { some: { tagId: { in: tagIds } } } });
  if (!or.length) return [];
  return db.post.findMany({
    where: { AND: [publicWhere(), { id: { not: post.id } }, { OR: or }] },
    select: cardSelect,
    orderBy: { publishedAt: "desc" },
    take,
  });
}

export async function getPrevNext(publishedAt: Date) {
  const [prev, next] = await Promise.all([
    db.post.findFirst({
      where: { AND: [publicWhere(), { publishedAt: { lt: publishedAt } }] },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.post.findFirst({
      where: { AND: [publicWhere(), { publishedAt: { gt: publishedAt, lte: new Date() } }] },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "asc" },
    }),
  ]);
  return { prev, next };
}

/* ---------------- navigation ---------------- */
export async function getNavigation() {
  const [s, tree] = await Promise.all([getSettings(), getCategoryTree()]);
  let links: { label: string; href: string }[] = [];
  try {
    links = JSON.parse(s.navLinks);
  } catch {}
  const cats =
    s.navAutoCategories === "true"
      ? tree.roots.filter((c) => c.showInNav).slice(0, Number(s.navMaxCategories) || 5)
      : [];
  const shortName = (name: string) =>
    name
      .replace(/^Music Genres$/i, "Genres")
      .replace(/^Music News$/i, "News")
      .replace(/^Music Culture$/i, "Culture");
  return {
    links,
    categories: cats.map((c) => ({
      name: shortName(c.name),
      fullName: c.name,
      href: `/category/${c.slug}`,
      children: c.children.filter((x) => x.showInNav).map((x) => ({ name: x.name, href: `/category/${c.slug}/${x.slug}` })),
    })),
  };
}

export async function getFooterGenres(take = 5) {
  const tree = await getCategoryTree();
  const parent = tree.all.find((c) => c.slug === "music-genres");
  const list = parent ? parent.children.slice(0, take) : [];
  return {
    parentHref: parent ? `/category/${parent.path.join("/")}` : "/posts",
    genres: list.map((g) => ({ name: g.name, href: `/category/${g.path.join("/")}` })),
    hasMore: parent ? parent.children.length > take : false,
  };
}

/* ---------------- homepage ---------------- */
export type HomeSection = {
  key: string;
  type: string;
  title: string;
  subtitle: string | null;
  posts?: PostCardData[];
  genres?: { name: string; slug: string; href: string; image: string | null; count: number }[];
  decades?: { name: string; slug: string; count: number }[];
  href?: string;
};

async function manualPosts(ids: string[], count: number) {
  if (!ids.length) return [];
  const rows = await db.post.findMany({ where: { AND: [publicWhere(), { id: { in: ids } }] }, select: cardSelect });
  const order = new Map(ids.map((id, i) => [id, i]));
  return rows.sort((a, b) => (order.get(a.id)! - order.get(b.id)!)).slice(0, count);
}

export async function getHomepage(): Promise<HomeSection[]> {
  const sections = await db.homepageSection.findMany({ where: { enabled: true }, orderBy: { order: "asc" } });
  const tree = await getCategoryTree();
  const usedIds = new Set<string>();
  const built: HomeSection[] = [];

  for (const s of sections) {
    const base = { key: s.key, type: s.type, title: s.title, subtitle: s.subtitle };
    const catHref = s.categoryId && tree.map.get(s.categoryId) ? `/category/${tree.map.get(s.categoryId)!.path.join("/")}` : undefined;

    if (s.type === "newsletter") {
      built.push(base);
      continue;
    }

    if (s.type === "genres") {
      const parent = s.categoryId ? tree.map.get(s.categoryId) : tree.all.find((c) => c.slug === "music-genres") ?? null;
      const kids = parent ? parent.children : [];
      if (!kids.length) continue;
      const counts = await db.postCategory.groupBy({
        by: ["categoryId"],
        where: { categoryId: { in: kids.map((k) => k.id) }, post: publicWhere() },
        _count: { _all: true },
      });
      const cm = new Map(counts.map((c) => [c.categoryId, c._count._all]));
      const activeKids = kids.filter((k) => (cm.get(k.id) ?? 0) > 0);
      const source = activeKids.length >= s.count ? activeKids : kids;
      const genres = source
        .slice(0, s.count)
        .map((k) => ({ name: k.name, slug: k.slug, href: `/category/${k.path.join("/")}`, image: k.image, count: cm.get(k.id) ?? 0 }));
      if (genres.length) built.push({ ...base, genres, href: catHref ?? (parent ? `/category/${parent.path.join("/")}` : "/posts") });
      continue;
    }

    if (s.type === "decades") {
      const tags = await db.tag.findMany({
        where: { name: { in: ["1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"] } },
        select: { name: true, slug: true, _count: { select: { posts: { where: { post: publicWhere() } } } } },
        orderBy: { name: "asc" },
      });
      const decades = tags.filter((t) => t._count.posts > 0).map((t) => ({ name: t.name, slug: t.slug, count: t._count.posts }));
      if (decades.length) built.push({ ...base, decades });
      continue;
    }

    const excludeWhere = usedIds.size ? { id: { notIn: [...usedIds] } } : {};

    if (s.type === "trending") {
      let posts: PostCardData[];
      if (s.mode === "MANUAL") {
        posts = await manualPosts(s.postIds, s.count);
      } else {
        const since = new Date(Date.now() - 14 * 86400000);
        const grouped = await db.postView.groupBy({
          by: ["postId"],
          where: { createdAt: { gte: since }, post: { AND: [publicWhere(), excludeWhere] } },
          _count: { _all: true },
          orderBy: { _count: { postId: "desc" } },
          take: s.count,
        });
        posts = await manualPosts(grouped.map((g) => g.postId), s.count);
        if (posts.length < s.count) {
          const skip = [...usedIds, ...posts.map((p) => p.id)];
          const extra = await db.post.findMany({
            where: { AND: [publicWhere(), { id: { notIn: skip } }] },
            select: cardSelect,
            orderBy: { viewCount: "desc" },
            take: s.count - posts.length,
          });
          posts = [...posts, ...extra];
        }
      }
      if (posts.length) {
        posts.forEach((p) => usedIds.add(p.id));
        built.push({ ...base, posts });
      }
      continue;
    }

    if (s.type === "popular") {
      const posts =
        s.mode === "MANUAL"
          ? await manualPosts(s.postIds, s.count)
          : await db.post.findMany({ where: { AND: [publicWhere(), excludeWhere] }, select: cardSelect, orderBy: { viewCount: "desc" }, take: s.count });
      if (posts.length) {
        posts.forEach((p) => usedIds.add(p.id));
        built.push({ ...base, posts });
      }
      continue;
    }

    // hero, latest-news, new-articles, culture and any custom post list
    let posts: PostCardData[];
    if (s.mode === "MANUAL") {
      posts = await manualPosts(s.postIds, s.count);
    } else if (s.categoryId) {
      const ids = await descendantIds(s.categoryId);
      posts = await db.post.findMany({
        where: { AND: [publicWhere(), { categories: { some: { categoryId: { in: ids } } } }, excludeWhere] },
        select: cardSelect,
        orderBy: { publishedAt: "desc" },
        take: s.count,
      });
      if (posts.length < s.count) {
        const skip = [...usedIds, ...posts.map((p) => p.id)];
        const fallback = await db.post.findMany({
          where: { AND: [publicWhere(), { categories: { some: { categoryId: { in: ids } } } }, { id: { notIn: skip } }] },
          select: cardSelect,
          orderBy: { publishedAt: "desc" },
          take: s.count - posts.length,
        });
        posts = [...posts, ...fallback];
      }
    } else {
      posts = await db.post.findMany({
        where: { AND: [publicWhere(), excludeWhere] },
        select: cardSelect,
        orderBy: { publishedAt: "desc" },
        take: s.count,
      });
    }
    if (posts.length) {
      posts.forEach((p) => usedIds.add(p.id));
      const fallbackHref = s.type === "latest-news" ? "/news" : s.type === "hero" ? undefined : catHref ?? "/posts";
      built.push({ ...base, posts, href: fallbackHref });
    }
  }
  return built;
}
