"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";

/* ---------- Figure: image + caption ---------- */
function FigureView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  return (
    <NodeViewWrapper as="figure" className={`figure my-6 ${selected ? "ring-2 ring-pink rounded-lg" : ""}`} data-drag-handle>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={node.attrs.src} alt={node.attrs.alt} className="mx-auto max-h-[480px] rounded-lg" />
      <div className="mt-2 grid gap-2 sm:grid-cols-2" contentEditable={false}>
        <input className="input !py-1.5 text-xs" placeholder="Caption (shown under the image)" value={node.attrs.caption} onChange={(e) => updateAttributes({ caption: e.target.value })} />
        <div className="flex gap-2">
          <input className="input !py-1.5 text-xs" placeholder="Alt text (describe the image)" value={node.attrs.alt} onChange={(e) => updateAttributes({ alt: e.target.value })} />
          <button type="button" onClick={deleteNode} className="btn-danger btn-sm shrink-0">Remove</button>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export const Figure = Node.create({
  name: "figure",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: null }, alt: { default: "" }, caption: { default: "" } };
  },
  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (el) => {
          const img = (el as HTMLElement).querySelector("img");
          if (!img) return false;
          return { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "", caption: (el as HTMLElement).querySelector("figcaption")?.textContent || "" };
        },
      },
      { tag: "img[src]", getAttrs: (el) => ({ src: (el as HTMLElement).getAttribute("src"), alt: (el as HTMLElement).getAttribute("alt") || "", caption: "" }) },
    ];
  },
  renderHTML({ node }) {
    const { src, alt, caption } = node.attrs;
    const img = ["img", { src, alt: alt || "" }] as const;
    return caption ? ["figure", { class: "figure" }, img, ["figcaption", {}, caption]] : ["figure", { class: "figure" }, img];
  },
  addNodeView() {
    return ReactNodeViewRenderer(FigureView);
  },
});

/* ---------- Embed: YouTube / Spotify ---------- */
function EmbedView({ node, deleteNode, selected }: NodeViewProps) {
  return (
    <NodeViewWrapper className={`embed embed-${node.attrs.kind} relative my-6 ${selected ? "ring-2 ring-pink" : ""}`} data-drag-handle>
      <div className="pointer-events-none overflow-hidden rounded-xl" style={node.attrs.kind === "youtube" ? { aspectRatio: "16/9" } : { height: 152 }}>
        <iframe src={node.attrs.src} className="h-full w-full border-0" title="Embedded media" loading="lazy" />
      </div>
      <div contentEditable={false} className="mt-1 flex items-center justify-between text-xs text-zinc-500">
        <span>{node.attrs.kind === "youtube" ? "YouTube" : "Spotify"} embed</span>
        <button type="button" onClick={deleteNode} className="text-red-400 hover:underline">Remove</button>
      </div>
    </NodeViewWrapper>
  );
}

export const Embed = Node.create({
  name: "embed",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: null }, kind: { default: "youtube" } };
  },
  parseHTML() {
    return [
      {
        tag: "div[data-embed]",
        getAttrs: (el) => {
          const f = (el as HTMLElement).querySelector("iframe");
          return f ? { src: f.getAttribute("src"), kind: (el as HTMLElement).getAttribute("data-embed") } : false;
        },
      },
    ];
  },
  renderHTML({ node }) {
    const { src, kind } = node.attrs;
    return [
      "div",
      mergeAttributes({ class: `embed embed-${kind}`, "data-embed": kind }),
      ["iframe", { src, width: "100%", height: kind === "spotify" ? "352" : "", allow: "encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "true", loading: "lazy", title: "Embedded media" }],
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(EmbedView);
  },
});
