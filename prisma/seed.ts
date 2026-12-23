import { PrismaClient } from "@prisma/client";
import { auth } from "../src/lib/auth";
import { slugify, readingTime } from "../src/lib/utils";

const db = new PrismaClient();
const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;
const IMG = [
  "photo-1511671782779-c97d3d27a1d4", "photo-1493225457124-a3eb161ffa5f", "photo-1470225620780-dba8ba36b745",
  "photo-1514320291840-2e0a9bf2a9ae", "photo-1459749411175-04bf5292ceea", "photo-1501386761578-eac5c94b800a",
  "photo-1516280440614-37939bbacd81", "photo-1415201364774-f6f0bb35f28f", "photo-1507838153414-b4b713384a76",
  "photo-1510915361894-db8b60106cb1", "photo-1498038432885-c6f3f1b912ee", "photo-1520523839897-bd0b52f945a0",
  "photo-1524368535928-5b5e00ddc76b", "photo-1506157786151-b8491531f063", "photo-1429962714451-bb934ecdc4ec",
  "photo-1471478331149-c72f17e33c73", "photo-1487180144351-b8472da7d491", "photo-1445985543470-41fba5c3144a",
].map(U);

type Cat = { name: string; desc?: string; children?: Cat[]; img?: number };
const CATS: Cat[] = [
  { name: "Music News", desc: "Breaking stories, tours, festivals and the business of music.", img: 3, children: [{ name: "Industry" }, { name: "Tours & Festivals" }, { name: "Awards" }] },
  {
    name: "Music Genres", desc: "Explore western music by sound, from pop to metal and everything between.", img: 6,
    children: [
      { name: "Pop", img: 0 }, { name: "Hip-Hop", img: 2 },
      { name: "Rock", img: 9, children: [{ name: "Classic Rock" }, { name: "Punk" }] },
      { name: "R&B", img: 14 }, { name: "EDM", img: 2 }, { name: "Country", img: 9 }, { name: "Jazz", img: 8 },
      { name: "Metal", img: 4 }, { name: "Classical", img: 16 }, { name: "Reggae", img: 5 }, { name: "Blues", img: 13 },
      { name: "Latin", img: 11 }, { name: "Indie & Alternative", img: 17 },
    ],
  },
  { name: "New Releases", desc: "The albums and singles landing this week and what they mean.", img: 7, children: [{ name: "Albums" }, { name: "Singles" }] },
  { name: "Music Culture", desc: "Fashion, film, scenes and the people who shape how we listen.", img: 15, children: [{ name: "Fashion & Style" }, { name: "Film & TV" }] },
  { name: "Playlists", desc: "Hand-built listening for every mood, moment and miles of road.", img: 10 },
  { name: "Music History", desc: "How we got here: the records, rooms and revolutions.", img: 10 },
  { name: "Music Trends", desc: "What is rising, what is fading and why it matters.", img: 12 },
];

const TAGS = ["Vinyl", "Live Music", "Festival Season", "Songwriting", "Production", "Streaming", "Guitar", "Synths", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s", "Interview", "Essay", "Road Trip", "Studio Life", "Debut"];

const PARA = [
  "Every great record starts with a decision: what to leave out. The most memorable songs of any era are rarely the busiest ones. They hold a single idea steady and let the arrangement breathe around it.",
  "Listen closely and the production tells its own story. The room tone, the squeak of a pedal, a vocal take that was almost thrown away: these small imperfections are what separate a recording from a performance.",
  "Scenes do not appear overnight. They grow in cramped venues, shared rehearsal spaces and group chats, and the sound that eventually reaches the mainstream is usually years old by the time anyone names it.",
  "Technology has always shaped taste. The electric guitar, the multitrack tape, the drum machine and the laptop each looked like a threat to musicianship before becoming the foundation of a new tradition.",
  "For listeners, the shift has been just as dramatic. Albums once demanded an evening; playlists now travel with us through commutes, workouts and late nights, and artists write with that reality in mind.",
  "What endures is the human element. A lyric that lands, a chord change that surprises, a chorus a thousand people sing back at the same moment: no format has managed to replace that.",
  "Independent labels and self-releasing artists have rewritten the rules of discovery. A well-placed live session or a patient email list can now do the work that once required a billboard.",
  "If you are new to this corner of music, start with the records everyone argues about. The arguments are the best map you will find.",
];
const QUOTES = [
  "A song is a small room you invite strangers into. Make it worth the visit.",
  "You can hear the decade in the snare. You can hear the person in the silence between.",
  "The best live shows feel like a conversation that the whole room is having at once.",
];

type P = { t: string; cat: string; extra?: string[]; tags: string[]; ex: string; d: number; v: number; embed?: boolean; table?: boolean; draft?: boolean; sched?: boolean };
const POSTS: P[] = [
  { t: "Why the Guitar Solo Is Quietly Making a Comeback", cat: "rock", extra: ["music-trends"], tags: ["Guitar", "Essay", "2020s"], ex: "After a decade of tight radio edits, young players are rediscovering the extended solo, and audiences are leaning in.", d: 1, v: 920 },
  { t: "Festival Season Preview: The Lineups Shaping Summer", cat: "tours-festivals", tags: ["Festival Season", "Live Music"], ex: "From desert stages to city parks, a look at the bills, the headliners and the smaller acts worth arriving early for.", d: 2, v: 780 },
  { t: "Inside the Return of Vinyl Pressing Plants", cat: "industry", extra: ["music-trends"], tags: ["Vinyl", "Production"], ex: "Demand for records keeps climbing, and the factories that press them are racing to keep up.", d: 3, v: 640 },
  { t: "Ten New Albums Worth Your Attention This Month", cat: "albums", tags: ["Debut", "Essay"], ex: "A quick, opinionated guide to the records landing now, from hushed folk to maximalist pop.", d: 1, v: 1100, table: true },
  { t: "The Song That Taught a Generation to Write Hooks", cat: "pop", extra: ["music-history"], tags: ["Songwriting", "1980s"], ex: "A close reading of the chorus craft that still shapes pop today.", d: 5, v: 540 },
  { t: "Hip-Hop's Sampling Renaissance, Explained", cat: "hip-hop", tags: ["Production", "Essay", "1990s"], ex: "Producers are digging deeper than ever, and the crates are producing surprising results.", d: 4, v: 830 },
  { t: "How Punk Rebuilt Music From the Basement Up", cat: "punk", extra: ["rock", "music-history"], tags: ["1970s", "Live Music"], ex: "Three chords, no budget and a thousand tiny venues: the blueprint of every do-it-yourself scene since.", d: 8, v: 420 },
  { t: "A Beginner's Guide to Jazz Without the Intimidation", cat: "jazz", tags: ["Essay", "1960s"], ex: "Five doors into jazz that require no theory degree, only patience and a decent pair of headphones.", d: 6, v: 710 },
  { t: "Country's New Wave Is Heading Somewhere Unexpected", cat: "country", extra: ["music-trends"], tags: ["Songwriting", "2020s"], ex: "Genre lines are blurring in Nashville and beyond, and the storytelling is sharper for it.", d: 7, v: 600 },
  { t: "Behind the Board: A Day in a Small Studio", cat: "music-culture", tags: ["Studio Life", "Production", "Interview"], ex: "We spent a day with an engineer who makes records on a shoestring and gets results that sound anything but.", d: 9, v: 380 },
  { t: "Road Trip Playlist: 25 Songs for Long Highways", cat: "playlists", tags: ["Road Trip", "Vinyl"], ex: "Windows down, volume up: a sequenced run of songs built for the long middle of a drive.", d: 3, v: 990, embed: true },
  { t: "The Electronic Underground Goes Mainstream", cat: "edm", extra: ["music-trends"], tags: ["Synths", "2010s", "Live Music"], ex: "Club sounds that once lived in warehouses are now headlining festivals worldwide.", d: 10, v: 570 },
  { t: "Blues Roots: The Rhythm Beneath Everything", cat: "blues", extra: ["music-history"], tags: ["1960s", "Guitar", "Essay"], ex: "Trace almost any modern genre back far enough and you find the twelve bars that started it.", d: 12, v: 340 },
  { t: "R&B's Quiet Storm Is Back", cat: "rb", tags: ["2020s", "Songwriting"], ex: "Smooth, late-night and unhurried: a new generation is reviving a classic mood.", d: 6, v: 480 },
  { t: "Heavy Metal and the Art of the Album Cover", cat: "metal", extra: ["music-culture"], tags: ["Vinyl", "1980s"], ex: "Long before streaming thumbnails, a gatefold sleeve was half the experience.", d: 11, v: 310 },
  { t: "Latin Rhythms Are Rewriting the Global Charts", cat: "latin", extra: ["music-news"], tags: ["Streaming", "2020s"], ex: "Streaming data shows a decisive shift in what the world is listening to.", d: 2, v: 860 },
  { t: "Indie Labels on Surviving the Streaming Era", cat: "indie-alternative", extra: ["industry"], tags: ["Streaming", "Interview"], ex: "Small labels share what actually works when the algorithm is not on your side.", d: 14, v: 290 },
  { t: "What Classical Music Can Teach Pop Producers", cat: "classical", tags: ["Production", "Essay"], ex: "Dynamics, patience and structure: old lessons that still land.", d: 15, v: 260 },
  { t: "Reggae's Long Shadow Across Modern Pop", cat: "reggae", extra: ["music-history"], tags: ["1970s", "Essay"], ex: "That off-beat pulse is everywhere once you start listening for it.", d: 13, v: 330 },
  { t: "Fashion Meets Sound: How Stage Style Became Identity", cat: "fashion-style", extra: ["music-culture"], tags: ["Live Music", "1970s", "Essay"], ex: "From leather jackets to sequins, what artists wear tells you what they mean.", d: 9, v: 410 },
  { t: "Soundtracks That Became Bigger Than the Films", cat: "film-tv", tags: ["Vinyl", "1980s", "Essay"], ex: "A look at the on-screen needle drops that outlived the credits.", d: 16, v: 270 },
  { t: "Awards Season: The Nominees Nobody Predicted", cat: "awards", tags: ["Debut"], ex: "A few surprises, a few snubs and one genuinely emotional shortlist.", d: 4, v: 520 },
  { t: "Debut Singles to Watch This Week", cat: "singles", tags: ["Debut", "2020s"], ex: "Four new names with songs that deserve more than one listen.", d: 0, v: 150 },
  { t: "Millennial Nostalgia and the 2000s Pop Revival", cat: "music-trends", extra: ["pop"], tags: ["2000s", "Streaming"], ex: "Why the sounds of the early 2000s are suddenly everywhere again.", d: 5, v: 450 },
  { t: "The 1990s Alternative Boom, Revisited", cat: "indie-alternative", extra: ["music-history"], tags: ["1990s", "Guitar", "Essay"], ex: "Flannel, feedback and a surprising amount of melody: what the decade got right.", d: 18, v: 310 },
  { t: "Draft: Upcoming Interview With a Touring Drummer", cat: "music-culture", tags: ["Interview"], ex: "A work-in-progress draft you can edit or delete from the admin panel.", d: 0, v: 0, draft: true },
];

async function main() {
  // ---- admin user
  const email = process.env.ADMIN_EMAIL || "admin@westernmusic.local";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe!2026";
  const ctx = await auth.$context;
  let admin = await db.user.findUnique({ where: { email } });
  if (!admin) {
    const hash = await ctx.password.hash(password);
    admin = await db.user.create({
      data: { name: "Editor in Chief", email, emailVerified: true, role: "ADMIN" },
    });
    await db.account.create({
      data: { userId: admin.id, accountId: admin.id, providerId: "credential", password: hash },
    });
  }

  if ((await db.category.count()) > 0) {
    console.log("Content already seeded; skipping demo content.");
    return;
  }

  // ---- categories
  const bySlug = new Map<string, string>();
  const make = async (c: Cat, parentId: string | null, order: number) => {
    const slug = slugify(c.name === "R&B" ? "rb" : c.name);
    const row = await db.category.create({
      data: { name: c.name, slug, description: c.desc ?? `${c.name} stories, features and news.`, parentId, order, image: c.img !== undefined ? IMG[c.img] : null },
    });
    bySlug.set(slug, row.id);
    let i = 0;
    for (const ch of c.children ?? []) await make(ch, row.id, i++);
  };
  let o = 0;
  for (const c of CATS) await make(c, null, o++);

  // ---- tags
  const tagIds = new Map<string, string>();
  for (const name of TAGS) {
    const t = await db.tag.create({ data: { name, slug: slugify(name) } });
    tagIds.set(name, t.id);
  }

  // ---- posts
  let n = 0;
  for (const p of POSTS) {
    const i = n++;
    const paras = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => PARA[(k + i) % PARA.length]);
    let html = `<p>${p.ex} ${paras[0]}</p><h2>The big picture</h2><p>${paras[1]}</p><p>${paras[2]}</p>`;
    html += `<blockquote><p>${QUOTES[i % QUOTES.length]}</p></blockquote>`;
    html += `<h2>What to listen for</h2><p>${paras[3]}</p><ul><li>Start with the opening thirty seconds and note what is missing.</li><li>Follow one instrument all the way through.</li><li>Replay the chorus on speakers, then on headphones.</li></ul>`;
    html += `<figure class="figure"><img src="${IMG[(i + 3) % IMG.length]}" alt="Crowd and stage lights at a live show" /><figcaption>The room is part of the record. Photo: Unsplash.</figcaption></figure>`;
    html += `<h3>Why it still matters</h3><p>${paras[4]}</p><p>${paras[5]}</p>`;
    if (p.table) html += `<h2>At a glance</h2><table><tbody><tr><th>Mood</th><th>Start here</th><th>Best on</th></tr><tr><td>Hushed</td><td>The folk pick</td><td>Headphones</td></tr><tr><td>Big</td><td>The pop pick</td><td>Car speakers</td></tr><tr><td>Weird</td><td>The wildcard</td><td>A quiet room</td></tr></tbody></table>`;
    if (p.embed) html += `<h2>Press play</h2><div class="embed embed-spotify" data-embed="spotify"><iframe src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M" width="100%" height="352" allow="encrypted-media" loading="lazy" title="Spotify playlist"></iframe></div>`;
    html += `<hr /><p>${paras[6]} ${paras[7]}</p>`;

    const slug = slugify(p.t);
    const catId = bySlug.get(p.cat)!;
    const cats = [...new Set([p.cat, ...(p.extra ?? [])])].map((s) => bySlug.get(s)!).filter(Boolean);
    const published = new Date(Date.now() - p.d * 86400000 - i * 3600000);
    const post = await db.post.create({
      data: {
        title: p.t, slug, excerpt: p.ex, content: html, featuredImage: IMG[i % IMG.length],
        imageAlt: `Editorial image for ${p.t}`, primaryCategoryId: catId, authorId: admin.id,
        status: p.draft ? "DRAFT" : "PUBLISHED", publishedAt: p.draft ? null : published,
        readingTime: readingTime(html), viewCount: p.v,
        seoTitle: p.t, metaDescription: p.ex.slice(0, 155),
        categories: { create: cats.map((categoryId) => ({ categoryId })) },
        tags: { create: p.tags.map((t) => ({ tagId: tagIds.get(t)! })) },
      },
    });
    // recent views for trending (spread across last 10 days)
    const recent = Math.min(40, Math.round(p.v / 20));
    if (recent && !p.draft) {
      await db.postView.createMany({
        data: Array.from({ length: recent }, (_, k) => ({ postId: post.id, createdAt: new Date(Date.now() - ((k * 7919) % (10 * 86400000))) })),
      });
    }
  }

  // ---- homepage sections
  const id = (s: string) => bySlug.get(s) ?? null;
  const S = [
    ["hero", "hero", "Featured Stories", "The stories shaping the conversation", 5, null],
    ["trending", "trending", "Trending Now", "What everyone is reading this week", 6, null],
    ["genres", "genres", "Browse Music Genres", "Find your sound", 13, id("music-genres")],
    ["latest-news", "latest-news", "Latest Music News", "Fresh from the newsroom", 5, id("music-news")],
    ["new-articles", "new-articles", "New Music Articles", "Releases and first listens", 6, id("new-releases")],
    ["popular", "popular", "Most Popular", "The reads you keep coming back to", 5, null],
    ["culture", "culture", "Music Culture Stories", "Beyond the music", 4, id("music-culture")],
    ["decades", "decades", "Music by Decade", "Travel through time, one era at a time", 8, null],
    ["newsletter", "newsletter", "Never Miss a Track", "", 0, null],
  ] as const;
  for (let k = 0; k < S.length; k++) {
    const [key, type, title, subtitle, count, categoryId] = S[k];
    await db.homepageSection.create({ data: { key, type, title, subtitle, count, categoryId, order: k, enabled: true, mode: "AUTO" } });
  }
  console.log(`Seeded ${POSTS.length} posts. Admin: ${email}`);
}

main().then(() => db.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
