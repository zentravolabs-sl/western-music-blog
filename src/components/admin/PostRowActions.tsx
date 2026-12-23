"use client";

import Link from "next/link";
import { ConfirmButton } from "@/components/ActionForm";
import { deletePostAction, setPostStatusAction } from "@/actions/admin";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import toast from "react-hot-toast";

export function PostRowActions({ id, slug, status, canManage }: { id: string; slug: string; status: string; canManage: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (s: "DRAFT" | "PUBLISHED" | "ARCHIVED") =>
    start(async () => {
      const r = await setPostStatusAction(id, s);
      r.ok ? toast.success(r.message!) : toast.error(r.error!);
      router.refresh();
    });
  const live = status === "PUBLISHED" || status === "SCHEDULED";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Link href={`/admin/posts/${id}`} className="btn-ghost btn-sm">Edit</Link>
      <Link href={`/admin/preview/${id}`} target="_blank" className="btn-ghost btn-sm">Preview</Link>
      {live && <Link href={`/article/${slug}`} target="_blank" className="btn-ghost btn-sm">View</Link>}
      {canManage && (
        <>
          {status !== "PUBLISHED" && <button disabled={pending} onClick={() => run("PUBLISHED")} className="btn-ghost btn-sm !border-emerald-500/40 !text-emerald-400">Publish</button>}
          {live && <button disabled={pending} onClick={() => run("DRAFT")} className="btn-ghost btn-sm">Unpublish</button>}
          {status !== "ARCHIVED" && <button disabled={pending} onClick={() => run("ARCHIVED")} className="btn-ghost btn-sm">Archive</button>}
          <ConfirmButton confirm="Permanently delete this post? This cannot be undone." action={() => deletePostAction(id).then((r) => { router.refresh(); return r; })}>Delete</ConfirmButton>
        </>
      )}
    </div>
  );
}
