/**
 * Supabase Storage for uploaded pictures. Anyone can view them; only the server,
 * which holds the secret key, can add or delete them. The key must never reach
 * the browser. scripts/setup-storage.mjs makes the bucket.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { IMAGE_BUCKET } from "@/lib/images";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

export const STORAGE_NOT_SET_UP =
  "Picture upload isn’t set up. Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local, then restart the server.";

export const storageReady = () => config() !== null;

const publicPrefix = (url: string) =>
  `${url}/storage/v1/object/public/${IMAGE_BUCKET}/`;

const headers = (key: string) => ({
  apikey: key,
  Authorization: `Bearer ${key}`,
});

/** Stores a prepared WebP under a new random name and gives its address. */
export async function storeImage(
  folder: "products" | "categories",
  data: Buffer,
): Promise<{ src: string } | { error: string }> {
  const storage = config();
  if (!storage) return { error: STORAGE_NOT_SET_UP };
  // the uploader's file name is never used
  const path = `${folder}/${randomUUID()}.webp`;
  try {
    const response = await fetch(
      `${storage.url}/storage/v1/object/${IMAGE_BUCKET}/${path}`,
      {
        method: "POST",
        headers: {
          ...headers(storage.key),
          "Content-Type": "image/webp",
          "Cache-Control": "max-age=31536000",
        },
        body: new Uint8Array(data),
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (response.ok) return { src: publicPrefix(storage.url) + path };
    console.error("Picture upload refused:", response.status, await response.text());
  } catch (error) {
    console.error("Picture upload failed:", (error as Error).message);
  }
  return { error: "The picture couldn’t be uploaded. Try again." };
}

/**
 * Removes a picture this app uploaded; other addresses are left alone. A failure
 * only leaves a spare file behind, so it is logged and not raised.
 */
export async function removeImage(src: string) {
  const storage = config();
  if (!storage || !src.startsWith(publicPrefix(storage.url))) return;
  const path = src.slice(publicPrefix(storage.url).length);
  try {
    const response = await fetch(
      `${storage.url}/storage/v1/object/${IMAGE_BUCKET}/${path}`,
      {
        method: "DELETE",
        headers: headers(storage.key),
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (!response.ok) console.error("Picture not removed:", response.status, path);
  } catch (error) {
    console.error("Picture not removed:", (error as Error).message, path);
  }
}
