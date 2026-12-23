"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import toast from "react-hot-toast";
import { Embed, Figure } from "./extensions";
import { MediaPicker, uploadFile } from "../ImageField";
import { toEmbedUrl } from "@/lib/embed";

function Btn({ on, active, label, children, disabled }: { on: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={on}
      className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs font-semibold transition disabled:opacity-30 ${active ? "bg-accent-gradient text-white" : "text-zinc-300 hover:bg-steel"}`}>
      {children}
    </button>
  );
}
const Sep = () => <span className="mx-1 h-5 w-px bg-steel" />;

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), h4: e.isActive("heading", { level: 4 }),
      p: e.isActive("paragraph"), bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"),
      ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"), link: e.isActive("link"),
      table: e.isActive("table"), undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const insertFigure = (src: string, alt = "") => editor.chain().focus().insertContent({ type: "figure", attrs: { src, alt, caption: "" } }).run();

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", prev || "https://");
    if (url === null) return;
    if (url.trim() === "") return void editor.chain().focus().extendMarkRange("link").unsetLink().run();
    if (!/^(https?:\/\/|mailto:|\/)/i.test(url.trim())) return void toast.error("Links must start with https://, http://, mailto: or /");
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };
  const addEmbed = (kind: "youtube" | "spotify") => {
    const url = window.prompt(kind === "youtube" ? "Paste a YouTube video URL" : "Paste a Spotify track, album or playlist URL");
    if (!url) return;
    const e = toEmbedUrl(url);
    if (!e || e.kind !== kind) return void toast.error(`That does not look like a valid ${kind === "youtube" ? "YouTube" : "Spotify"} link`);
    editor.chain().focus().insertContent({ type: "embed", attrs: e }).run();
  };

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-0.5 rounded-t-xl border-b border-steel bg-charcoal p-1.5" role="toolbar" aria-label="Formatting">
      <Btn label="Paragraph" active={s.p} on={() => editor.chain().focus().setParagraph().run()}>P</Btn>
      <Btn label="Heading 2" active={s.h2} on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Btn>
      <Btn label="Heading 3" active={s.h3} on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Btn>
      <Btn label="Heading 4" active={s.h4} on={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>H4</Btn>
      <Sep />
      <Btn label="Bold" active={s.bold} on={() => editor.chain().focus().toggleBold().run()}><b>B</b></Btn>
      <Btn label="Italic" active={s.italic} on={() => editor.chain().focus().toggleItalic().run()}><i>I</i></Btn>
      <Btn label="Underline" active={s.underline} on={() => editor.chain().focus().toggleUnderline().run()}><u>U</u></Btn>
      <Sep />
      <Btn label="Bulleted list" active={s.ul} on={() => editor.chain().focus().toggleBulletList().run()}>• List</Btn>
      <Btn label="Numbered list" active={s.ol} on={() => editor.chain().focus().toggleOrderedList().run()}>1. List</Btn>
      <Btn label="Blockquote" active={s.quote} on={() => editor.chain().focus().toggleBlockquote().run()}>“ ”</Btn>
      <Btn label="Divider" on={() => editor.chain().focus().setHorizontalRule().run()}>―</Btn>
      <Sep />
      <Btn label="Link" active={s.link} on={setLink}>Link</Btn>
      <Btn label="Upload image" disabled={busy} on={() => fileRef.current?.click()}>{busy ? "…" : "Image"}</Btn>
      <Btn label="Image from library" on={() => setPicker(true)}>Library</Btn>
      <Btn label="Insert table" on={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>Table</Btn>
      <Btn label="YouTube embed" on={() => addEmbed("youtube")}>YouTube</Btn>
      <Btn label="Spotify embed" on={() => addEmbed("spotify")}>Spotify</Btn>
      <Sep />
      <Btn label="Undo" disabled={!s.undo} on={() => editor.chain().focus().undo().run()}>↶</Btn>
      <Btn label="Redo" disabled={!s.redo} on={() => editor.chain().focus().redo().run()}>↷</Btn>
      {s.table && (
        <div className="flex w-full flex-wrap items-center gap-0.5 border-t border-steel pt-1.5">
          <span className="px-2 text-[11px] uppercase tracking-wider text-zinc-500">Table</span>
          <Btn label="Add column" on={() => editor.chain().focus().addColumnAfter().run()}>+ Col</Btn>
          <Btn label="Delete column" on={() => editor.chain().focus().deleteColumn().run()}>− Col</Btn>
          <Btn label="Add row" on={() => editor.chain().focus().addRowAfter().run()}>+ Row</Btn>
          <Btn label="Delete row" on={() => editor.chain().focus().deleteRow().run()}>− Row</Btn>
          <Btn label="Toggle header row" on={() => editor.chain().focus().toggleHeaderRow().run()}>Header</Btn>
          <Btn label="Delete table" on={() => editor.chain().focus().deleteTable().run()}>Delete table</Btn>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
          setBusy(true);
          try { const m = await uploadFile(f); insertFigure(m.url, m.alt || ""); } catch (err) { toast.error(err instanceof Error ? err.message : "Upload failed"); } finally { setBusy(false); }
        }} />
      {picker && <MediaPicker onClose={() => setPicker(false)} onPick={(m) => insertFigure(m.url, m.alt || "")} />}
    </div>
  );
}

export function RichEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer nofollow" } } }),
      Placeholder.configure({ placeholder: "Start writing your story…" }),
      Table.configure({ resizable: false }), TableRow, TableHeader, TableCell,
      Figure, Embed,
    ],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    editorProps: { attributes: { "aria-label": "Article content" } },
  });

  // Allow parent to replace content (e.g. restoring an autosaved draft)
  const last = useRef(value);
  useEffect(() => {
    if (editor && value !== last.current && value !== editor.getHTML()) editor.commands.setContent(value, { emitUpdate: false });
    last.current = value;
  }, [value, editor]);

  return (
    <div className="rounded-xl border border-steel bg-coal">
      {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-steel" />}
      <div className="editor-surface"><EditorContent editor={editor} /></div>
    </div>
  );
}
