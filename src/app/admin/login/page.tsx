"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

const schema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(8, "Password must be at least 8 characters") });
type V = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });
  const onSubmit = async (v: V) => {
    setBusy(true);
    const { error } = await authClient.signIn.email({ email: v.email, password: v.password });
    setBusy(false);
    if (error) return toast.error(error.message || "Invalid email or password");
    router.push("/admin");
    router.refresh();
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,.25),transparent_60%)] p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-5 !p-8" noValidate>
        <div><p className="kicker">Admin</p><h1 className="mt-1 font-serif text-3xl font-black text-white">Sign in to the studio</h1></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" className="input" {...register("email")} />{errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}</div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" className="input" {...register("password")} />{errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}</div>
        <button disabled={busy} className="btn-primary w-full">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
