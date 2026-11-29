import Image from "next/image"
import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Price } from "@/components/store/price"
import type { Money } from "@/lib/money"
import { cn } from "@/lib/utils"

export type ProductSummary = {
  name: string
  /** Leave out while there is no product page: the tile then has no link or hover. */
  href?: ComponentProps<typeof Link>["href"]
  image: { src: string; alt: string; position?: string }
  price: Money
  compareAt?: Money
  /** One short fact: material, size, colour count. */
  detail?: string
  badge?: { label: string; variant?: ComponentProps<typeof Badge>["variant"] }
}

/**
 * An open tile: the photograph carries it, with no box, shadow or overlay.
 * The whole tile is one link. Anything in `action` stays separately clickable.
 */
function ProductCard({
  product,
  // about twice the tile's width, so a wide photograph cropped to 4:5 stays sharp
  sizes = "(min-width: 1024px) 45vw, 95vw",
  action,
  className,
}: {
  product: ProductSummary
  sizes?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <article className={cn("group/product flex h-full flex-col gap-4", className)}>
      <div className="relative flex flex-1 flex-col gap-3">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes={sizes}
            style={{ objectPosition: product.image.position }}
            className={cn(
              "object-cover",
              product.href &&
                "transition-transform duration-[400ms] ease-ui group-hover/product:scale-[1.03] group-hover/product:duration-[600ms]"
            )}
          />
        </div>
        <div className="grid gap-1">
          <h3 className="text-body font-medium">
            {product.href ? (
              <Link
                href={product.href}
                className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 group-hover/product:decoration-current after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
              >
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h3>
          {product.detail ? (
            <p className="text-small text-muted-foreground">{product.detail}</p>
          ) : null}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <Price amount={product.price} compareAt={product.compareAt} />
          {product.badge ? (
            <Badge variant={product.badge.variant}>{product.badge.label}</Badge>
          ) : null}
        </div>
      </div>
      {action}
    </article>
  )
}

/** Two across on a phone, four from 1024px. */
function ProductGrid({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 lg:grid-cols-4",
        className
      )}
      {...props}
    />
  )
}

export { ProductCard, ProductGrid }
