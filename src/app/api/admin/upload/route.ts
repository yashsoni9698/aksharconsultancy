import { AuthError, requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request";
import { saveUpload, UploadError } from "@/lib/storage";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return Response.json({ error: "Request refused." }, { status: 403 });
    const admin = await requireAdmin();
    if (admin.role !== "SUPER_ADMIN" && admin.permissions.length === 0) throw new AuthError("You do not have access to upload files.");
    const kind = new URL(request.url).searchParams.get("kind") === "video" ? "video" : "image";
    if (!request.body) throw new UploadError("Choose a file to upload.");
    return Response.json({ url: await saveUpload(request.body, kind) });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.message }, { status: 401 });
    if (error instanceof UploadError) return Response.json({ error: error.message }, { status: 400 });
    console.error("Upload failed:", error);
    return Response.json({ error: "The file could not be read or saved. Try another file." }, { status: 500 });
  }
}
