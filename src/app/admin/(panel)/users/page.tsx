import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ActionForm } from "@/components/ActionForm";
import { UserRow } from "@/components/admin/UserRow";
import { createUserAction } from "@/actions/admin";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireUser(["ADMIN"]);
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { posts: true } } } });
  return (
    <>
      <AdminHeader title="Users" desc="Admins manage everything. Editors publish and manage content. Authors can only write drafts of their own posts." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-steel/60 rounded-2xl border border-steel/70">
          {users.map((u) => <UserRow key={u.id} u={{ id: u.id, name: u.name, email: u.email, role: u.role, posts: u._count.posts }} isMe={u.id === me.id} />)}
        </ul>
        <ActionForm action={createUserAction} resetOnSuccess className="card space-y-3 self-start">
          <h2 className="font-serif text-lg font-bold text-white">Add user</h2>
          <input name="name" required placeholder="Full name" className="input" aria-label="Name" />
          <input name="email" type="email" required placeholder="Email" className="input" aria-label="Email" />
          <input name="password" type="password" required minLength={8} placeholder="Password (min 8 chars)" className="input" autoComplete="new-password" aria-label="Password" />
          <select name="role" defaultValue="EDITOR" className="input" aria-label="Role"><option value="ADMIN">Admin</option><option value="EDITOR">Editor</option><option value="AUTHOR">Author</option></select>
          <button className="btn-primary w-full">Create user</button>
        </ActionForm>
      </div>
    </>
  );
}
