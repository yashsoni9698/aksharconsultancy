"use client";

/** Sends a file with progress. Large videos go straight to Cloudinary when it is set up. */
export async function uploadFile(file: File, kind: "image" | "video", onProgress: (percent: number) => void): Promise<string> {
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
      const error = request.response?.error;
      reject(new Error((typeof error === "string" ? error : error?.message) || "The upload failed. Try a smaller file."));
    };
    request.send(body);
  });
}
