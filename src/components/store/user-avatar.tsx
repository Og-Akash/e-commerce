import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A user's chosen picture, or their initial. It is decoration: whatever uses it
 * must say who or what it is in text or in a label.
 */
export function UserAvatar({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className?: string;
}) {
  const shape = cn("size-12 shrink-0 rounded-full", className);
  return src ? (
    <Image src={src} alt="" width={96} height={96} className={shape} />
  ) : (
    <span
      aria-hidden
      className={cn(
        shape,
        "grid place-items-center border bg-raised font-medium uppercase",
      )}
    >
      {Array.from(name.trim())[0]}
    </span>
  );
}
