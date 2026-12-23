export const EMBED_HOSTS = ["www.youtube.com", "www.youtube-nocookie.com", "open.spotify.com"];

/** Validates and normalises a YouTube/Spotify URL into a safe embed URL. */
export function toEmbedUrl(raw: string): { kind: "youtube" | "spotify"; src: string } | null {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.replace(/^m\./, "www.");
    if (EMBED_HOSTS.includes(host) && /^\/embed\//.test(u.pathname)) {
      return { kind: host.includes("spotify") ? "spotify" : "youtube", src: u.toString() };
    }
    if (host === "www.youtube.com" || host === "youtube.com") {
      const id = u.searchParams.get("v");
      if (id && /^[\w-]{6,15}$/.test(id)) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "youtu.be") {
      const id = u.pathname.slice(1);
      if (/^[\w-]{6,15}$/.test(id)) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "open.spotify.com") {
      const m = u.pathname.match(/^\/(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/);
      if (m) return { kind: "spotify", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
    }
  } catch {}
  return null;
}
