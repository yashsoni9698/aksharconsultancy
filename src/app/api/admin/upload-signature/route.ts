import { AuthError, requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request";
import { signVideoUpload } from "@/lib/storage";

/** Returns { direct: null } when Cloudinary is not set up; the browser then uses /api/admin/upload. */
export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return Response.json({ error: "Request refused." }, { status: 403 });
    const admin = await requireAdmin();
    if (admin.role !== "SUPER_ADMIN" && admin.permissions.length === 0) throw new AuthError("You do not have access to upload files.");
    return Response.json({ direct: signVideoUpload() });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.message }, { status: 401 });
    throw error;
  }
}
