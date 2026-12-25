import "server-only";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, open, rename, stat, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { v2 as cloudinary } from "cloudinary";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import { cloudinaryConfig } from "@/lib/env";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const FOLDER = "akshar-consultancy";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm" };

export class UploadError extends Error {}

const uploadDir = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "./storage/uploads");

function configureCloudinary() {
  const config = cloudinaryConfig();
  if (!config) return null;
  cloudinary.config({ cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret, secure: true });
  return config;
}

/** Lets the browser send a large video straight to Cloudinary without seeing the API secret. */
export function signVideoUpload() {
  const config = configureCloudinary();
  if (!config) return null;
  const params = { timestamp: Math.round(Date.now() / 1000), folder: `${FOLDER}/videos`, allowed_formats: "mp4,webm" };
  return {
    url: `https://api.cloudinary.com/v1_1/${config.cloudName}/video/upload`,
    fields: { ...params, api_key: config.apiKey, signature: cloudinary.utils.api_sign_request(params, config.apiSecret) },
  };
}

function limit(max: number) {
  let total = 0;
  return new Transform({
    transform(chunk: Buffer, _encoding, done) {
      total += chunk.length;
      if (total > max) done(new UploadError(`This file is larger than the ${Math.round(max / 1024 / 1024)} MB limit.`));
      else done(null, chunk);
    },
  });
}

/**
 * Images are decoded and re-encoded, which strips metadata and anything hidden in
 * the file. Videos are checked by their first bytes, never by name or header.
 */
export async function saveUpload(body: ReadableStream<Uint8Array>, kind: "image" | "video"): Promise<string> {
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const temp = path.join(/* turbopackIgnore: true */ dir, `.${randomUUID()}.part`);
  try {
    await pipeline(
      Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]),
      limit(kind === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES),
      createWriteStream(temp),
    );
    const handle = await open(temp);
    const head = Buffer.alloc(4100);
    const { bytesRead } = await handle.read(head, 0, head.length, 0);
    await handle.close();
    const type = await fileTypeFromBuffer(head.subarray(0, bytesRead));

    if (kind === "video") {
      const extension = type && VIDEO_TYPES[type.mime];
      if (!extension) throw new UploadError("Upload an MP4 or WebM video.");
      const name = `${randomUUID()}.${extension}`;
      await rename(temp, path.join(/* turbopackIgnore: true */ dir, name));
      return `/media/${name}`;
    }

    if (!type || !IMAGE_TYPES.has(type.mime)) throw new UploadError("Upload a JPG, PNG, WebP or AVIF image.");
    const image = await sharp(temp, { limitInputPixels: 80_000_000 })
      .rotate()
      .resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();

    if (configureCloudinary()) {
      return await new Promise<string>((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: `${FOLDER}/images`, resource_type: "image" }, (error, result) =>
            result ? resolve(result.secure_url) : reject(new Error(error?.message ?? "Cloudinary upload failed")),
          )
          .end(image);
      });
    }
    const name = `${randomUUID()}.webp`;
    await writeFile(path.join(/* turbopackIgnore: true */ dir, name), image);
    return `/media/${name}`;
  } finally {
    await unlink(temp).catch(() => {});
  }
}

const MEDIA_NAME = /^[0-9a-f-]{36}\.(webp|mp4|webm)$/;
const CONTENT_TYPES: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };

export async function openMedia(name: string) {
  const match = MEDIA_NAME.exec(name);
  if (!match) return null;
  const file = path.join(/* turbopackIgnore: true */ uploadDir(), name);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return null;
  return {
    size: info.size,
    contentType: CONTENT_TYPES[match[1]],
    stream: (start: number, end: number) =>
      Readable.toWeb(createReadStream(file, { start, end })) as unknown as ReadableStream<Uint8Array>,
  };
}

/** Deletes an uploaded file. Links to other sites are left alone. */
export async function removeMedia(url: string) {
  try {
    if (url.startsWith("/media/")) {
      const name = url.slice("/media/".length);
      if (MEDIA_NAME.test(name)) await unlink(path.join(/* turbopackIgnore: true */ uploadDir(), name));
      return;
    }
    const config = configureCloudinary();
    const match = config && new RegExp(`^https://res\\.cloudinary\\.com/${config.cloudName}/(image|video)/upload/(?:v\\d+/)?(${FOLDER}/.+)\\.\\w+$`).exec(url);
    if (match) await cloudinary.uploader.destroy(match[2], { resource_type: match[1] });
  } catch (error) {
    console.error("Could not delete media:", error instanceof Error ? error.message : error);
  }
}
