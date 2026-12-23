import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "ADMIN" | "EDITOR" | "AUTHOR";
export type SessionUser = { id: string; name: string; email: string; role: Role };

export async function getUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user as { id: string; name: string; email: string; role?: string };
  return { id: u.id, name: u.name, email: u.email, role: (u.role as Role) || "AUTHOR" };
}

/** Require login (and optionally one of the roles). Redirects pages, throws for actions. */
export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  if (roles && !roles.includes(user.role)) throw new Error("You do not have permission to do this.");
  return user;
}

export const canPublish = (role: Role) => role === "ADMIN" || role === "EDITOR";
