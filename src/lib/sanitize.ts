import sanitizeHtml from "sanitize-html";
import { EMBED_HOSTS } from "./embed";

export function sanitizeContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "h2", "h3", "h4", "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "blockquote",
      "a", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td", "hr", "code", "pre",
      "div", "iframe", "colgroup", "col",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan", "colwidth"],
      td: ["colspan", "rowspan", "colwidth"],
      div: ["class", "data-embed"],
      iframe: ["src", "width", "height", "allow", "allowfullscreen", "frameborder", "loading", "title"],
      figure: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowedIframeHostnames: EMBED_HOSTS,
    allowedClasses: { div: ["embed", "embed-youtube", "embed-spotify"], figure: ["figure"] },
    transformTags: {
      a: (tag, attribs) => ({
        tagName: "a",
        attribs: { ...attribs, rel: "noopener noreferrer nofollow ugc", ...(attribs.href?.startsWith("http") ? { target: "_blank" } : {}) },
      }),
      img: (tag, attribs) => ({ tagName: "img", attribs: { ...attribs, loading: "lazy" } }),
    },
  });
}

export const cleanText = (s: string) => sanitizeHtml(s, { allowedTags: [], allowedAttributes: {} }).trim();
