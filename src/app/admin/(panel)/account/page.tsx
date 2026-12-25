import type { Metadata } from "next";
import { AccessForm, AddAdminForm, PasswordForm, RemoveAdmin } from "@/components/admin/AccountForms";
import { PageTitle } from "@/components/admin/ui";
import { PERMISSION_KEYS, PERMISSIONS, type Permission } from "@/lib/admin/permissions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
export const metadata: Metadata = { title: "Accounts" };
const known = (keys: string[]) => keys.filter((k): k is Permission => (PERMISSION_KEYS as string[]).includes(k));
export default async function AccountPage() {
  const admin = await requireAdminPage();
  const isSuperAdmin = admin.role === "SUPER_ADMIN";
  const users = isSuperAdmin
    ? await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, permissions: true, lastLoginAt: true } })
    : [];
  return (
    <>
      <PageTitle title="Accounts" text={isSuperAdmin ? "Super admins can open everything. For everyone else, choose which sections they can open." : undefined} />
      <div className="grid max-w-4xl gap-6">
        <section className="rounded-2xl bg-white p-6 sm:p-8">
          <h2 className="mb-5 text-xl tracking-[-0.02em]">Change your password</h2>
          <PasswordForm />
        </section>
        {isSuperAdmin && (
          <section className="rounded-2xl bg-white p-6 sm:p-8">
            <h2 className="mb-3 text-xl tracking-[-0.02em]">People with access</h2>
            <ul>
              {users.map((user) => {
                const permissions = known(user.permissions);
                const summary = user.role === "SUPER_ADMIN" ? "Super admin" : permissions.length ? PERMISSIONS.filter((p) => permissions.includes(p.key)).map((p) => p.label).join(", ") : "No sections yet";
                return (
                  <li key={user.id} className="border-b border-line/70 py-5 last:border-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{user.name}{user.id === admin.id && " (you)"}</p>
                        <p className="text-sm text-muted">{user.email}. {user.lastLoginAt ? `Last signed in ${formatDateTime(user.lastLoginAt)}` : "Has not signed in yet"}</p>
                        <p className="mt-1 text-sm">{summary}</p>
                      </div>
                      {user.id !== admin.id && <RemoveAdmin id={user.id} name={user.name} />}
                    </div>
                    {user.id !== admin.id && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm font-medium text-brand-700">Change access</summary>
                        <div className="mt-4">
                          <AccessForm id={user.id} initial={{ isSuperAdmin: user.role === "SUPER_ADMIN", permissions }} />
                        </div>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
            <h3 className="mt-8 mb-4 text-lg">Add a person</h3>
            <AddAdminForm />
          </section>
        )}
      </div>
    </>
  );
}
