import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { EditorLoader } from "../EditorLoader";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const el = await EditorLoader({ user, postId: id });
  if (el === null) notFound();
  if (el === "forbidden") return <p className="card text-red-300">You can only edit your own posts.</p>;
  return (<><AdminHeader title="Edit post" />{el}</>);
}
