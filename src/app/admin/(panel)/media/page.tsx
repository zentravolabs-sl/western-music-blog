import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { MediaManager } from "@/components/admin/MediaManager";
import { Pagination } from "@/components/Pagination";

export const metadata = { title: "Media Library" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser();
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [items, total] = await Promise.all([db.media.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * 24, take: 24 }), db.media.count()]);
  return (
    <>
      <AdminHeader title="Media Library" desc="Upload and manage images. Uploads go to Cloudinary when configured, otherwise to local storage." />
      <MediaManager items={items} canDelete={user.role !== "AUTHOR"} />
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / 24))} basePath="/admin/media" />
    </>
  );
}
