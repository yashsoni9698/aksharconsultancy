"use client";

/** Vercel rejects request bodies above about 4.5 MB, so images stay under 4 MB. */
const MAX_IMAGE_MB = 4;
const MAX_VIDEO_MB = 200;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
/** Returns a plain message when the file cannot be uploaded, so nothing is sent for a file that will fail. */
function checkFile(file: File, kind: "image" | "video") {
  const name = `"${file.name}"`;
  if (file.size === 0) return `${name} is empty. Choose another file.`;
  if (kind === "image") {
    if (!IMAGE_TYPES.includes(file.type)) return `${name} is not a supported image. Use a JPG, PNG, WebP or AVIF file.`;
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `${name} is ${megabytes(file.size)}. Photos must be ${MAX_IMAGE_MB} MB or smaller. Make it smaller (for example with squoosh.app) and try again.`;
  } else {
    if (!VIDEO_TYPES.includes(file.type)) return `${name} is not a supported video. Use an MP4 or WebM file.`;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return `${name} is ${megabytes(file.size)}. Videos must be ${MAX_VIDEO_MB} MB or smaller.`;
  }
  return null;
}
/** Sends a file with progress. Large videos go straight to Cloudinary when it is set up. */
export async function uploadFile(file: File, kind: "image" | "video", onProgress: (percent: number) => void): Promise<string> {
  const problem = checkFile(file, kind);
  if (problem) throw new Error(problem);
  if (kind === "video") {
    const signed = await fetch("/api/admin/upload-signature", { method: "POST" });
    const reply = await signed.json();
    if (!signed.ok) throw new Error(reply.error);
    if (reply.direct) {
      const form = new FormData();
      for (const [key, value] of Object.entries(reply.direct.fields)) form.append(key, String(value));
      form.append("file", file);
      return (await send(reply.direct.url, form, onProgress)).secure_url;
    }
  }
  return (await send(`/api/admin/upload?kind=${kind}`, file, onProgress)).url;
}

function send(url: string, body: FormData | File, onProgress: (percent: number) => void): Promise<Record<string, string>> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", url);
    request.responseType = "json";
    request.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    request.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
    request.onload = () => {
      if (request.status >= 200 && request.status < 300 && request.response) return resolve(request.response);
      if (request.status === 413) return reject(new Error("This file is too large for the server. Choose a smaller file."));
      const error = request.response?.error;
      reject(new Error((typeof error === "string" ? error : error?.message) || "The upload failed. Try a smaller file."));
    };
    request.send(body);
  });
}
