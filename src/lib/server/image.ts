/**
 * Checks an uploaded picture by reading it, not by trusting its name or the type
 * the browser claims, then writes it again as a new WebP file. What is stored is
 * only pixels: no location data, no scripts, nothing hidden after the picture.
 */
import "server-only";
import sharp from "sharp";
import {
  fileProblem,
  sizeProblem,
  UNREADABLE,
  WRONG_TYPE,
} from "@/lib/images";

const FORMATS = ["jpeg", "png", "webp"];
/** The longest side of the stored copy. */
const KEEP_SIDE = 2000;
/** Stops a small file that unpacks into an enormous picture. */
const MAX_PIXELS = 40_000_000;

export async function prepareImage(
  file: File,
): Promise<{ data: Buffer } | { error: string }> {
  // the declared size and type first, before reading the file
  const claimed = fileProblem(file);
  if (claimed) return { error: claimed };
  const bytes = Buffer.from(await file.arrayBuffer());

  try {
    const picture = sharp(bytes, { limitInputPixels: MAX_PIXELS });
    const { format, width, height, pages, orientation } =
      await picture.metadata();
    if (!format || !FORMATS.includes(format)) return { error: WRONG_TYPE };
    if ((pages ?? 1) > 1) return { error: "Animated pictures aren’t allowed." };
    if (!width || !height) return { error: UNREADABLE };
    // a phone photo may be stored on its side
    const turned = (orientation ?? 1) >= 5;
    const problem = sizeProblem(
      turned ? height : width,
      turned ? width : height,
    );
    if (problem) return { error: problem };

    // decodes every pixel, so a cut-off or damaged file fails here
    const data = await picture
      .rotate()
      .resize({
        width: KEEP_SIDE,
        height: KEEP_SIDE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
    return { data };
  } catch {
    return { error: UNREADABLE };
  }
}
