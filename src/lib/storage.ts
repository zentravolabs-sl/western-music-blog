import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const LOCAL_DIR = path.join(process.cwd(), ".uploads");

export const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
export const MAX_BYTES = 5 * 1024 * 1024;

/** Verify the real file signature, not just the client-reported mime type. */
export function detectMime(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (b.subarray(0, 4).toString() === "GIF8") return "image/gif";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

export async function storeImage(buf: Buffer, mime: string) {
  if (cloudinaryEnabled()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true,
    });
    const res = await new Promise<{ secure_url: string; public_id: string; width: number; height: number; bytes: number }>((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: "western-music-blog", resource_type: "image" }, (err, r) => (err || !r ? reject(err) : resolve(r as never))).end(buf);
    });
    return { url: res.secure_url, publicId: res.public_id, width: res.width, height: res.height, bytes: res.bytes };
  }
  await mkdir(LOCAL_DIR, { recursive: true });
  const name = `${randomUUID()}.${ALLOWED[mime]}`;
  await writeFile(path.join(LOCAL_DIR, name), buf);
  return { url: `/api/files/${name}`, publicId: null, width: null, height: null, bytes: buf.length };
}

export async function readLocalFile(name: string) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(name)) return null;
  try {
    return await readFile(path.join(LOCAL_DIR, name));
  } catch {
    return null;
  }
}

export async function removeStoredFile(url: string, publicId: string | null) {
  if (publicId && cloudinaryEnabled()) {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    await cloudinary.uploader.destroy(publicId);
  } else if (url.startsWith("/api/files/")) {
    const name = url.split("/").pop()!;
    if (/^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(name)) await unlink(path.join(LOCAL_DIR, name));
  }
}
