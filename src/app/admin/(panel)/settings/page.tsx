import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SiteSettingsForm } from "@/components/admin/SettingsForms";

export const metadata = { title: "Website Settings" };

export default async function SettingsPage() {
  await requireUser(["ADMIN", "EDITOR"]);
  return (<><AdminHeader title="Website Settings" desc="Name, description, social links and ad placement." /><SiteSettingsForm s={await getSettings()} /></>);
}
