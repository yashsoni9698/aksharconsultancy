"use client";

import { useActionState, useState } from "react";
import { signIn } from "@/app/admin/actions";
import { inputClass, primaryButton } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="mt-8 grid gap-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block font-medium">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-medium">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>{pending ? "Signing in…" : "Sign in"}</button>
      <p role="alert" className="text-[0.9375rem] text-danger">{state?.error}</p>
    </form>
  );
}
