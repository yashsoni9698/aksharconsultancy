import { openMedia } from "@/lib/storage";

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const media = await openMedia((await params).name);
  if (!media) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "Content-Type": media.contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  // Safari only plays videos from servers that answer byte ranges.
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, media.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), media.size - 1) : media.size - 1;
    if (start > end || start >= media.size) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${media.size}` } });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${media.size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(media.stream(start, end), { status: 206, headers });
  }

  headers.set("Content-Length", String(media.size));
  return new Response(media.stream(0, media.size - 1), { headers });
}
