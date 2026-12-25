"use client";

import { useState } from "react";
import { type ActionResult, addAdmin, changePassword, removeAdmin, updateAdminAccess } from "@/app/admin/actions";
import { type Permission, PERMISSIONS } from "@/lib/admin/permissions";
import { ConfirmButton } from "./ConfirmButton";
import { inputClass, primaryButton, quietButton } from "./ui";

type FormField = { name: string; label: string; type: string; autoComplete: string; hint?: string };

function SmallForm({ fields, submit, action, done, children }: { fields: FormField[]; submit: string; action: (data: Record<string, string>, form: HTMLFormElement) => Promise<ActionResult>; done: string; children?: React.ReactNode }) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const errors = result && !result.ok ? (result.fieldErrors ?? {}) : {};
  return (
    <form
      className="grid max-w-md gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        const reply = await action(Object.fromEntries(new FormData(form)) as Record<string, string>, form).catch((): ActionResult => ({ ok: false, error: "Check your connection and try again." }));
        setBusy(false);
        setResult(reply);
        if (reply.ok) form.reset();
      }}
    >
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`account-${f.name}`} className="mb-1.5 block font-medium">{f.label}</label>
          <input id={`account-${f.name}`} name={f.name} type={f.type} required autoComplete={f.autoComplete} aria-invalid={!!errors[f.name]} className={inputClass} />
          {(errors[f.name] || f.hint) && <p className={`mt-1.5 text-sm ${errors[f.name] ? "text-danger" : "text-muted"}`}>{errors[f.name] ?? f.hint}</p>}
        </div>
      ))}
      {children}
      <button type="submit" disabled={busy} className={`${primaryButton} w-fit`}>{submit}</button>
      <p role="status" className={result?.ok ? "text-brand-700" : "text-danger"}>{result && (result.ok ? done : result.error)}</p>
    </form>
  );
}

export function PasswordForm() {
  return (
    <SmallForm
      fields={[
        { name: "current", label: "Current password", type: "password", autoComplete: "current-password" },
        { name: "next", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 12 characters. Other devices will be signed out." },
      ]}
      submit="Change password"
      done="Password changed."
      action={(d) => changePassword({ current: d.current, next: d.next })}
    />
  );
}

type Access = { isSuperAdmin: boolean; permissions: Permission[] };
const readAccess = (form: HTMLFormElement): Access => {
  const data = new FormData(form);
  return { isSuperAdmin: data.get("isSuperAdmin") === "on", permissions: data.getAll("permissions") as Permission[] };
};
/** The super admin switch and the list of sections. Sections are hidden for super admins, who get all of them. */
function AccessFields({ idPrefix, initial }: { idPrefix: string; initial: Access }) {
  const [isSuperAdmin, setSuperAdmin] = useState(initial.isSuperAdmin);
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2 font-medium">Access</legend>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="isSuperAdmin" checked={isSuperAdmin} onChange={(e) => setSuperAdmin(e.target.checked)} className="mt-1 size-4 accent-brand-700" />
        <span>
          <span className="block font-medium">Super admin</span>
          <span className="block text-sm text-muted">Can open every section and add, remove and change access for people.</span>
        </span>
      </label>
      {!isSuperAdmin && (
        <div className="grid gap-2 rounded-xl border border-line p-4 sm:grid-cols-2">
          <p className="text-sm text-muted sm:col-span-2">Sections this person can open. Dashboard and changing their own password are always available.</p>
          {PERMISSIONS.map((p) => (
            <label key={p.key} htmlFor={`${idPrefix}-${p.key}`} className="flex items-center gap-2.5">
              <input id={`${idPrefix}-${p.key}`} type="checkbox" name="permissions" value={p.key} defaultChecked={initial.permissions.includes(p.key)} className="size-4 accent-brand-700" />
              {p.label}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
export function AddAdminForm() {
  // A new key gives a fresh, empty form after each person is added.
  const [added, setAdded] = useState(0);
  return (
    <>
    {added > 0 && <p role="status" className="mb-4 text-brand-700">Account added.</p>}
    <SmallForm
      key={added}
      fields={[
        { name: "name", label: "Name", type: "text", autoComplete: "off" },
        { name: "email", label: "Email", type: "email", autoComplete: "off" },
        { name: "password", label: "First password", type: "password", autoComplete: "new-password", hint: "At least 12 characters. Ask them to change it after signing in." },
      ]}
      submit="Add person"
      done="Account added."
      action={async (d, form) => {
        const reply = await addAdmin({ name: d.name, email: d.email, password: d.password, ...readAccess(form) });
        if (reply.ok) setAdded((n) => n + 1);
        return reply;
      }}
    >
      <AccessFields idPrefix="new" initial={{ isSuperAdmin: false, permissions: [] }} />
    </SmallForm>
    </>
  );
}
export function AccessForm({ id, initial }: { id: string; initial: Access }) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const reply = await updateAdminAccess(id, readAccess(e.currentTarget)).catch((): ActionResult => ({ ok: false, error: "Check your connection and try again." }));
        setBusy(false);
        setResult(reply);
      }}
    >
      <AccessFields idPrefix={id} initial={initial} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={`${primaryButton} w-fit`}>Save access</button>
        <p role="status" className={result?.ok ? "text-brand-700" : "text-danger"}>{result && (result.ok ? "Access saved. It applies on their next page load." : result.error)}</p>
      </div>
    </form>
  );
}
export function RemoveAdmin({ id, name }: { id: string; name: string }) {
  return <ConfirmButton label="Remove" ariaLabel={`Remove ${name}`} title={`Remove ${name}?`} text="They will be signed out and lose access to this admin panel." confirm="Remove" action={() => removeAdmin(id)} className={quietButton} />;
}
