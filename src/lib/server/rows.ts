/** Turning database rows into the shapes the pages use. */
import type { Photo } from "@/data/store";

export const photoOf = (row: {
  imageSrc: string;
  imageAlt: string;
  imagePosition: string | null;
}): Photo => ({
  src: row.imageSrc,
  alt: row.imageAlt,
  position: row.imagePosition ?? undefined,
});

export const photoColumns = (photo: Photo) => ({
  imageSrc: photo.src,
  imageAlt: photo.alt,
  imagePosition: photo.position ?? null,
});

export type Spec = { term: string; value: string };

/** The column is JSON; anything that isn't a term and a value is left out. */
export const specsOf = (value: unknown): Spec[] =>
  Array.isArray(value)
    ? value.filter(
        (spec): spec is Spec =>
          typeof spec?.term === "string" && typeof spec?.value === "string",
      )
    : [];
