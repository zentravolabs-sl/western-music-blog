import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ConfirmButton } from "@/components/ActionForm";
import { deleteMessageAction, deleteSubscriberAction } from "@/actions/admin";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Newsletter" };

export default async function NewsletterAdmin() {
  await requireUser(["ADMIN", "EDITOR"]);
  const [subs, msgs, total] = await Promise.all([
    db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    db.newsletterSubscriber.count(),
  ]);
  return (
    <>
      <AdminHeader title="Newsletter" desc={`${total} subscribers`} action={<a href="/admin/newsletter/export" className="btn-ghost">Export CSV</a>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-serif text-lg font-bold text-white">Subscribers</h2>
          <ul className="divide-y divide-steel/60 text-sm">
            {subs.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2"><span className="truncate text-zinc-200">{s.email}</span><span className="shrink-0 text-xs text-zinc-500">{formatDate(s.createdAt)}</span><ConfirmButton confirm={`Remove ${s.email}?`} action={deleteSubscriberAction.bind(null, s.id)}>Remove</ConfirmButton></li>
            ))}
            {subs.length === 0 && <li className="py-6 text-center text-zinc-500">No subscribers yet.</li>}
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-3 font-serif text-lg font-bold text-white">Contact messages</h2>
          <ul className="space-y-4 text-sm">
            {msgs.map((m) => (
              <li key={m.id} className="rounded-lg bg-charcoal p-3">
                <div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-zinc-100">{m.name} <a href={`mailto:${m.email}`} className="font-normal text-pink">{m.email}</a></p><p className="text-xs text-zinc-500">{formatDate(m.createdAt)}</p></div>
                  <ConfirmButton confirm="Delete this message?" action={deleteMessageAction.bind(null, m.id)}>Delete</ConfirmButton></div>
                <p className="mt-2 whitespace-pre-wrap text-zinc-300">{m.message}</p>
              </li>
            ))}
            {msgs.length === 0 && <li className="py-6 text-center text-zinc-500">No messages.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
