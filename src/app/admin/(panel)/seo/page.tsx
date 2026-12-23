import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SeoSettingsForm } from "@/components/admin/SettingsForms";

export const metadata = { title: "SEO Settings" };

export default async function SeoPage() {
  await requireUser(["ADMIN", "EDITOR"]);
  return (<><AdminHeader title="SEO Settings" desc="Site-wide defaults for search engines and social sharing." /><SeoSettingsForm s={await getSettings()} /></>);
}
