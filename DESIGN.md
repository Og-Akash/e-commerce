# Storefront design system

Live reference: run `npm run dev` and open `/design-system`.

Tokens live in `src/app/globals.css`. This file says how to use them.

## Direction

Neutral and quiet. Product photographs supply the colour; the interface stays 90 to 95% neutral.

| Choice | Value |
| --- | --- |
| Source | `design-taste-frontend` skill, `product` page kind |
| Palette | `card-pastels`: off-white, black, one pink accent |
| Type | Figtree, one family |
| Radius | `soft`: 8, 12, 20 |
| Theme | Light only. The skill keeps dark pages for tech products |

## Colour

Components use roles, never hex values. Raw values appear only in the `--p-*` block.

| Role | Use |
| --- | --- |
| `background`, `foreground` | Page and text |
| `surface` | Photo wells and panels |
| `raised` | Fields and popovers |
| `muted-foreground` | Details and meta, not main reading text |
| `primary` | The main button and the focus ring |
| `primary-text` | The accent as small text or a thin mark |
| `destructive` | Errors and removal |
| `border`, `border-strong` | Decorative hairlines |
| `input` | Edges of form controls (3:1 or more) |

- Keep the accent under about 3% of a screen, apart from the main button.
- `accent` is shadcn's neutral hover fill. It is **not** the brand colour; that is `primary`.
- Never add violet or lavender. Product swatch colours are data and are exempt.
- `ground-base`, `ground-surface` and `ground-inverse` re-point the roles for everything inside.
- To rebrand, change `--p-accent` and check `--p-accent-ink` on it (4.5:1 or more). Then check
  `primary-text` on all three grounds. Also update `themeColor` in `layout.tsx` if the page
  background changes, and the values listed on the reference page.

## Type

| Class | Size, 390 to 1440px | Use |
| --- | --- | --- |
| `text-h1` | 38 to 72 | One per page |
| `text-h2` | 30 to 48 | Section headings |
| `text-h3` | 24 to 28 | Product name on its own page |
| `text-title` | 18 to 20 | Panel titles |
| `text-lead` | 18 to 20 | The line under the h1 |
| `text-stat` | 28 to 38 | Large price |
| `text-body` | 16 | Everything people read |
| `text-small` | 14 | Labels, details, stock lines |
| `text-label` | 13 | Badges and meta; nothing goes smaller |

- Headings are weight 400. Text is 400 or 500. The wordmark alone uses 600.
- Use sentence case. No tracked capitals.
- Keep lines to 62 characters or fewer.
- A new size must also be registered in `src/lib/utils.ts`.

## Space, shape, layout

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px (Tailwind `1 2 3 4 6 8 12 16 24 32`).
- Radius: `rounded-lg` 8 for controls, `rounded-xl` 12 for panels, `rounded-2xl` 20 for cards and
  photos. `rounded-xs` 4 is for badges. Swatches are circles.
- `page-wrap` is the one content column: 1280px at most, with 24, 48 or 80px side margins.
- `section-space` is the standard vertical padding for a section.
- Separate sections with space or a change of ground, not with rules or shadows.
- Do not nest boxes more than two deep.

## Components

| Component | File in `src/components` |
| --- | --- |
| `Button` | `ui/button.tsx` |
| `TextField`, `SelectField` | `ui/field.tsx` |
| `Badge` | `ui/badge.tsx` |
| `SiteHeader` | `store/site-header.tsx` |
| `ProductCard`, `ProductGrid` | `store/product-card.tsx` |
| `Price` | `store/price.tsx` |
| `StockStatus` | `store/stock-status.tsx` |
| `OptionPicker` (chips and swatches) | `store/option-picker.tsx` |
| `QuantityStepper` | `store/quantity-stepper.tsx` |
| `CartLine` | `store/cart-line.tsx` |
| `OrderSummary` | `store/order-summary.tsx` |
| `SpecList` | `store/spec-list.tsx` |
| `CartDrawer` | `store/cart-drawer.tsx` |
| `ChoiceCards` (delivery, payment) | `store/choice-cards.tsx` |
| `Modal` | `store/modal.tsx` |
| `PageShell`, `Breadcrumbs`, `PageLoading` | `store/page-shell.tsx` |
| `EmptyState` | `store/empty-state.tsx` |
| `UserAvatar`, `AvatarPicker` | `store/user-avatar.tsx`, `account/avatar-picker.tsx` |
| `ShopBrowser`, `FilterPanel`, `ShopPagination` (12 a page) | `shop/` |
| `OrderStatusBadge`, `OrderItems` | `store/order-status.tsx`, `store/order-items.tsx` |

- **Avatars** are a fixed set, listed in `src/lib/avatars.ts`; there are no uploads. Like swatch
  colours, their artwork is exempt from the colour rules. Without one, show the user's initial.
- **Money** is in rupees, as an integer in minor units (`189900` is ₹1,899). Format it with
  `formatMoney`.
- **Buttons:** one filled button per view. `secondary` and `outline` look the same. Touch targets
  are 44px or more.
- **Button-styled links:** `className={buttonVariants({ variant: "secondary" })}` on a link. Pass
  extra classes as `className` inside the call, or wrap the call in `cn()`.
- **Forms:** labels are always visible. Validate on submit, put each error under its field, focus
  the first failure, and show success only after a real send.
- **Swatches:** on a product page, picking a swatch must change the photograph.
- **Adding shadcn components:** after `npx shadcn add`, change `from "cn"` to
  `from "@/lib/utils"`. Without this, `cn` can drop colour classes next to the custom text sizes.
  Also check the result against the radius and height rules above.

## Motion

- Easing is `ease-ui`. Hover takes about 150ms.
- Buttons rise 1px on hover and sink 1px when pressed.
- Product photos zoom to 1.03 inside their frame, and the product name underlines.
- Content does not fade in on scroll, and nothing tilts.
- Reduced-motion settings collapse all transitions.

## Photography

- Use 4:5 portrait frames on one consistent backdrop, in one light and grade.
- Put no captions, gradients or overlays on product photos. Badges sit below the photo.
- Alt text says what the picture shows.
- The four files in `public/photos` are **stand-ins** from Wikimedia Commons. Replace them before
  launch. While they are in use, keep the author and licence credits that are in the reference
  page footer (`public/photos/credits.json`).

## Copy

- Buttons are a verb and an object: "Add to cart".
- Headings name a thing.
- Never invent reviews, ratings, stock counts or delivery promises.

## Store pages

Pages under `src/app/(store)` share the header, footer and cart. A new page goes there and, except
for the home and product pages, starts with `PageShell`.

| Area | Routes |
| --- | --- |
| Shopping | `/`, `/shop`, `/products/[slug]`, `/cart` |
| Buying | `/checkout`, `/order-confirmation` |
| Account | `/login`, `/register`, `/account`, with `orders`, `orders/[id]`, `addresses`, `details` |
| Information | `/delivery`, `/faq`, `/contact`, `/about`, `/privacy`, `/terms` |

## What is real and what is a demo

Accounts are real: NextAuth (`src/auth.ts`), the `users` table and server actions in
`src/app/actions/account.ts`. So are the catalogue and delivery rates, read by
`src/lib/server/catalogue.ts`, and orders, in `src/lib/server/orders.ts`. Payment goes through
Cashfree, in test mode until it is set to production. The seeded goods and every photograph are
stand-ins. The cart and saved addresses are still in `localStorage` through `src/lib/persisted.ts`.

| Still missing | A real store needs |
| --- | --- |
| `src/lib/auth.ts` | Addresses saved on the server; email verification and password reset |
| Order emails | A receipt, and a way back to a guest order |
| Refunds | Made in Cashfree's dashboard today |

### Rules for orders and payment

- **Never take a price, total or payment result from the browser.** The server works out amounts,
  and only Cashfree's answer to the server marks an order paid. A redirect or webhook is only a
  reason to ask.
- Change an order's payment, status or stock in one transaction, with the order row locked.
- Only `src/lib/server/cashfree.ts` reads the Cashfree keys.
- Nothing in `server/orders.ts` checks who is asking; each caller must.

- **Catalogue data comes from the server.** A server component calls `getCatalogue` or
  `getShipping`. Client components get it as props, or from `useStoreData` for the cart and
  checkout. Never write products or prices into a component.
- Those reads are cached. After a write, a server action calls `updateTag(CATALOGUE_TAG)`.

## Two things that will catch you out

- **Pages stay alive.** With Cache Components, a page you leave is hidden, not removed. Reset
  messages, dialogs, timers and sensitive fields in a `useLayoutEffect` cleanup.
- **React Compiler.** It once broke a hook's inline callback and once read `value!.id` during
  render. Typecheck and build passed both times, so click through new pages in a production build.

## Admin

Pages under `src/app/admin`. Sign-in is `/admin/login`; every other page goes in the `(panel)`
group, which supplies the sidebar. Routes: `/admin` (overview), `analytics`, `orders`, `products`,
`categories`, `customers`, `couriers` and `settings`.

It uses the same tokens, with these differences for a working screen:

- The h1 is `text-h3`. Tables use `text-small`. There is no `page-wrap`; the content column sits
  beside the sidebar.
- Content sits in a `Panel` (12px radius, hairline edge) or a `StatTile` (surface fill).
- Charts are drawn in `foreground` ink, one series each, never in the accent. Each figure is also
  written out or listed in a table.
- Components are in `src/components/admin`. Use `DataTable`, `RecordForm`, `DeleteRecord` and
  `useServerForm` before writing new ones.

### Rules for admin code

- **Call `requireAdmin` in every server action and every data function.** `src/proxy.ts` and the
  layout are not the guard.
- **All admin data goes through `src/lib/admin/repository.ts`.** A change that reads, checks and
  then writes does it in one transaction, and a database rule backs up each rule that matters.
- **Validate on the server** with `formReader` in `forms.ts`.
- **Pictures go through `src/lib/admin/pictures.ts`**, which checks, re-encodes and uploads them,
  and removes a file once nothing shows it, past orders included. The Supabase secret key is read
  only in `src/lib/server/storage.ts`.
- Revenue and customers count paid orders only. An unpaid order can't be shipped.
- **Nothing in the web app may create an admin or change a role.** Sign-up writes `customer`.
  Admins are made only by `scripts/admin.mjs`. Don't add a route, action or form for it.
- Admins and shoppers are rows in the `users` table. Admin access needs `role = admin` and a
  password typed in the last 8 hours; both are checked on the server. Sign-in limits are held in
  memory, so they need shared storage before running more than one instance.

## Not covered yet

Product galleries and variants, wishlist, discount codes, tax, reviews, password reset and emails.
In the admin: staff accounts and roles, refunds, and creating orders. The shop filters and pages the
whole catalogue in the browser, and the admin lists load every row before paging. That suits a few
hundred products; beyond that, filter and page in the database.

## Building store pages

This system covers tokens and components. The skill also has page-level rules: section heights,
hero layouts, an entrance animation on the hero, scroll "moments" and an automated finish gate.
None of those are applied here. When you build the home or landing pages, run that workflow
from `.agents/skills/design-taste-frontend/SKILL.md`.
