import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ActionForm, ConfirmButton } from "@/components/ActionForm";
import { deleteTagAction, saveTagAction } from "@/actions/admin";
import { revalidatePath } from "next/cache";

export const metadata = { title: "Tags" };

export default async function Tags() {
  const user = await requireUser();
  const tags = await db.tag.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
  const manage = user.role !== "AUTHOR";
  async function create(fd: FormData) { "use server"; const r = await saveTagAction(fd); revalidatePath("/admin/tags"); return r; }
  async function rename(fd: FormData) { "use server"; const r = await saveTagAction(fd); revalidatePath("/admin/tags"); return r; }
  async function del(id: string) { "use server"; const r = await deleteTagAction(id); revalidatePath("/admin/tags"); return r; }
  return (
    <>
      <AdminHeader title="Tags" desc="Tags are created automatically when you add them to a post. Decade tags like “1980s” power the homepage Music by Decade section." />
      {manage && (
        <ActionForm action={create} resetOnSuccess className="mb-6 flex max-w-md gap-2">
          <input name="name" required placeholder="New tag name" className="input" aria-label="New tag name" /><button className="btn-primary shrink-0">Add tag</button>
        </ActionForm>
      )}
      <ul className="divide-y divide-steel/60 rounded-2xl border border-steel/70">
        {tags.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 p-3">
            {manage ? (
              <ActionForm action={rename} className="flex flex-1 items-center gap-2">
                <input type="hidden" name="id" value={t.id} />
                <input name="name" defaultValue={t.name} className="input max-w-xs !py-1.5" aria-label={`Rename ${t.name}`} />
                <button className="btn-ghost btn-sm">Rename</button>
              </ActionForm>
            ) : <span className="flex-1 text-zinc-200">{t.name}</span>}
            <span className="text-xs text-zinc-500">{t._count.posts} posts · /tag/{t.slug}</span>
            {manage && <ConfirmButton confirm={`Delete tag “${t.name}”? It will be removed from ${t._count.posts} posts.`} action={del.bind(null, t.id)}>Delete</ConfirmButton>}
          </li>
        ))}
        {tags.length === 0 && <li className="p-10 text-center text-zinc-500">No tags yet.</li>}
      </ul>
    </>
  );
}
