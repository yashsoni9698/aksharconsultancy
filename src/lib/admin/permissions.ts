/** Admin sections a super admin can give people access to. Dashboard and Accounts are always open. */
export const PERMISSIONS = [
  { key: "packages", label: "Tour packages", href: "/admin/packages" },
  { key: "stories", label: "Visa success gallery", href: "/admin/stories" },
  { key: "reviews", label: "Reviews", href: "/admin/reviews" },
  { key: "team", label: "Team", href: "/admin/team" },
  { key: "services", label: "Services", href: "/admin/services" },
  { key: "videos", label: "Homepage videos", href: "/admin/videos" },
  { key: "statistics", label: "Statistics", href: "/admin/statistics" },
  { key: "about", label: "About Us", href: "/admin/about" },
  { key: "settings", label: "Website settings", href: "/admin/settings" },
] as const;
export type Permission = (typeof PERMISSIONS)[number]["key"];
export const PERMISSION_KEYS = PERMISSIONS.map((p) => p.key) as [Permission, ...Permission[]];
type Access = { role: "SUPER_ADMIN" | "ADMIN"; permissions: string[] };
/** Super admins can open everything. Everyone else only what a super admin ticked for them. */
export const can = (admin: Access, permission: Permission) => admin.role === "SUPER_ADMIN" || admin.permissions.includes(permission);
/** Which sidebar link a path belongs to, or null for pages everyone can open. */
export const permissionForPath = (href: string) => PERMISSIONS.find((p) => href.startsWith(p.href))?.key ?? null;
