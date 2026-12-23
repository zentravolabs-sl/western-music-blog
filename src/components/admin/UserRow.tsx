"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import toast from "react-hot-toast";
import { ConfirmButton } from "@/components/ActionForm";
import { deleteUserAction, updateUserRoleAction } from "@/actions/admin";

export function UserRow({ u, isMe }: { u: { id: string; name: string; email: string; role: string; posts: number }; isMe: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <li className="flex flex-wrap items-center gap-3 p-3 text-sm">
      <div className="min-w-0 flex-1"><p className="truncate font-semibold text-zinc-100">{u.name} {isMe && <span className="text-xs text-pink">(you)</span>}</p><p className="truncate text-xs text-zinc-500">{u.email} · {u.posts} posts</p></div>
      <select disabled={isMe || pending} value={u.role} aria-label={`Role for ${u.name}`} className="input !w-auto !py-1.5" onChange={(e) => start(async () => { const r = await updateUserRoleAction(u.id, e.target.value as never); r.ok ? toast.success(r.message!) : toast.error(r.error!); router.refresh(); })}>
        <option value="ADMIN">Admin</option><option value="EDITOR">Editor</option><option value="AUTHOR">Author</option>
      </select>
      {!isMe && <ConfirmButton confirm={`Delete ${u.name}? Their posts will be kept.`} action={() => deleteUserAction(u.id).then((r) => { router.refresh(); return r; })}>Delete</ConfirmButton>}
    </li>
  );
}
