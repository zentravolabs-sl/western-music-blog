"use client";

import { useRef, useTransition } from "react";
import toast from "react-hot-toast";
import type { ActionResult } from "@/lib/action";

/** Generic form that calls a server action and shows toast feedback. */
export function ActionForm({
  action, children, className, resetOnSuccess = false, onDone,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onDone?: (r: ActionResult) => void;
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  return (
    <form
      ref={ref}
      className={className}
      aria-busy={pending}
      action={(fd) =>
        start(async () => {
          try {
            const r = await action(fd);
            if (r.ok) {
              toast.success(r.message || "Saved");
              if (resetOnSuccess) ref.current?.reset();
            } else toast.error(r.error || "Something went wrong");
            onDone?.(r);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Something went wrong");
          }
        })
      }
    >
      <fieldset disabled={pending} className="contents">{children}</fieldset>
    </form>
  );
}

/** Button that confirms, then runs a server action. */
export function ConfirmButton({
  action, confirm: msg = "Are you sure?", children, className = "btn-danger btn-sm",
}: { action: () => Promise<ActionResult>; confirm?: string; children: React.ReactNode; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      onClick={() => {
        if (!window.confirm(msg)) return;
        start(async () => {
          try {
            const r = await action();
            if (r.ok) toast.success(r.message || "Done");
            else toast.error(r.error || "Failed");
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Failed");
          }
        });
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}
