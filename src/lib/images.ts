/**
 * What a product or category picture may be. The browser checks these first to
 * answer quickly; the server checks them again and is the one that counts.
 * No imports: scripts/setup-storage.mjs uses this too.
 */
export const IMAGE_BUCKET = "product-images";

export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;
/** Pixels. Smaller looks soft in the shop; far larger is almost surely a mistake. */
export const IMAGE_MIN_SIDE = 500;
export const IMAGE_MAX_SIDE = 8000;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const IMAGE_RULES = `JPEG, PNG or WebP, 4 MB at most, from ${IMAGE_MIN_SIDE} to ${IMAGE_MAX_SIDE} pixels on each side.`;

export const WRONG_TYPE = "Choose a JPEG, PNG or WebP picture.";
export const UNREADABLE = "That file can’t be read as a picture. Choose another.";

export function fileProblem({ size, type }: { size: number; type: string }) {
  if (!IMAGE_TYPES.includes(type)) return WRONG_TYPE;
  if (size === 0) return "That file is empty.";
  if (size > IMAGE_MAX_BYTES) {
    return `That file is ${(size / 1024 / 1024).toFixed(1)} MB. The limit is 4 MB.`;
  }
}

export function sizeProblem(width: number, height: number) {
  if (Math.min(width, height) < IMAGE_MIN_SIDE) {
    return `That picture is ${width} × ${height} pixels. Each side needs ${IMAGE_MIN_SIDE} or more.`;
  }
  if (Math.max(width, height) > IMAGE_MAX_SIDE) {
    return `That picture is ${width} × ${height} pixels. Each side can be ${IMAGE_MAX_SIDE} at most.`;
  }
}
