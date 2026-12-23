import { requireUser } from "@/lib/session";
import { getNavigation, getSettings } from "@/lib/queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { NavigationManager } from "@/components/admin/NavigationManager";

export const metadata = { title: "Navigation Manager" };

export default async function NavPage() {
  await requireUser(["ADMIN", "EDITOR"]);
  const [s, nav] = await Promise.all([getSettings(), getNavigation()]);
  return (
    <>
      <AdminHeader title="Navigation Manager" desc="Control the links in the website header and footer." />
      <NavigationManager links={nav.links} auto={s.navAutoCategories === "true"} max={Number(s.navMaxCategories) || 6} categories={nav.categories.map((c) => c.name)} />
    </>
  );
}
