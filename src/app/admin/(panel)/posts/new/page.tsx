import { requireUser } from "@/lib/session";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { EditorLoader } from "../EditorLoader";

export const metadata = { title: "New post" };

export default async function NewPost() {
  const user = await requireUser();
  return (<><AdminHeader title="New post" desc="Write, add an image, preview, then publish." /><EditorLoader user={user} /></>);
}
