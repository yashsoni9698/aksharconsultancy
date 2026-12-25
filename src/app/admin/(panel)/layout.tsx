import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { can, PERMISSION_KEYS } from "@/lib/admin/permissions";
import { requireAdminPage } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Akshar admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  const allowed = PERMISSION_KEYS.filter((key) => can(admin, key));
  return <AdminShell name={admin.name} allowed={allowed}>{children}</AdminShell>;
}
