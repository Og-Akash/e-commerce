/**
 * The picture on a product or category form. The order matters: every field is
 * checked first, then the file is uploaded, then the row is written. A refused
 * write removes the new file, and a replaced file is removed once nothing shows
 * it. Callers check the admin session first.
 */
import "server-only";
import type { Photo } from "@/data/store";
import { IMAGE_RULES } from "@/lib/images";
import { prepareImage } from "@/lib/server/image";
import {
  removeImage,
  storageReady,
  storeImage,
  STORAGE_NOT_SET_UP,
} from "@/lib/server/storage";
import type { formReader } from "./forms";
import { isImageUsed, type Refusal } from "./repository";

type Picture = { alt: string; keep?: Photo; upload?: Buffer };

/** Only used if a form fails without naming a field. */
export const pictureProblem = {
  ok: false,
  errors: { image: `Choose a picture. ${IMAGE_RULES}` },
};

/** Marks what is wrong on the form. Nothing is uploaded yet. */
export async function readPicture(
  form: ReturnType<typeof formReader>,
  data: FormData,
  current: Photo | undefined,
): Promise<Picture | undefined> {
  const file = data.get("image");
  // an empty file field still arrives, as a file with no bytes and a made-up name
  const chosen = file instanceof File && file.size > 0;
  let picture: Omit<Picture, "alt"> | undefined;

  if (chosen && !storageReady()) {
    form.fail("image", STORAGE_NOT_SET_UP);
  } else if (chosen) {
    const prepared = await prepareImage(file);
    if ("error" in prepared) form.fail("image", prepared.error);
    else picture = { upload: prepared.data };
  } else if (current) {
    picture = { keep: current };
  } else {
    form.fail("image", `Choose a picture. ${IMAGE_RULES}`);
  }

  const alt = form.text("imageAlt", {
    required: "Say what the picture shows.",
    max: 200,
  });
  return picture && { alt, ...picture };
}

export async function removeIfUnused(src: string) {
  if (!(await isImageUsed(src))) await removeImage(src);
}

export async function writeWithPicture(
  folder: "products" | "categories",
  { alt, keep, upload }: Picture,
  current: Photo | undefined,
  write: (photo: Photo) => Promise<{ id: string } | Refusal>,
): Promise<{ id: string } | Refusal> {
  let photo: Photo;
  if (upload) {
    const stored = await storeImage(folder, upload);
    if ("error" in stored) return stored;
    // the old crop position belongs to the old picture
    photo = { src: stored.src, alt };
  } else {
    photo = { ...keep!, alt };
  }

  let written: { id: string } | Refusal;
  try {
    written = await write(photo);
  } catch (error) {
    if (upload) await removeImage(photo.src);
    throw error;
  }
  if ("error" in written) {
    if (upload) await removeImage(photo.src);
  } else if (current && current.src !== photo.src) {
    await removeIfUnused(current.src);
  }
  return written;
}
