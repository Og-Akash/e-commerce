This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Sign-in and admin

Shoppers and admins share the `users` table and sign in with email and password (NextAuth, with an
encrypted JWT cookie). Set `AUTH_SECRET` in `.env.local` (see `.env.example`).

Anyone can register at `/register`, which only ever creates a customer. **The web app has no way to
create an admin.** From a trusted machine with the database credentials:

- `npm run admin:create` (the same as `node scripts/create-admin.mjs`) makes a new admin, or
  promotes an existing account and replaces its password. It asks for the email and password in the
  terminal.
- `npm run admin:revoke` turns an admin back into a customer and signs them out everywhere.

Then sign in at [http://localhost:3000/admin](http://localhost:3000/admin).

## Catalogue

Products, categories, couriers and delivery rates live in the database, and the shop reads them. On
a new database, after the migrations:

```bash
npm run db:seed         # 3 categories, 60 products and the delivery rates
npm run storage:setup   # the Supabase Storage bucket for uploaded pictures
```

Seeding only adds what is missing, so it is safe to repeat: your edits stay, nothing is deleted, and
a seeded product you deleted comes back. The goods are made up (`scripts/seed-data.mjs`) and their
pictures are licensed stand-ins. `next build` reads the catalogue, so it needs the database too. A
change made in the admin shows the next time a shop page is loaded (a tab that is already open can
keep what it has for a few minutes); one made straight in the database takes a few minutes. The
first of these relies on `cache-handler.cjs`, which works round a Next.js bug explained in that file.

## Payments

Checkout takes payment on Cashfree's page. Set these in `.env.local`, then restart the server:

- `CASHFREE_APP_ID` and `CASHFREE_SECRET_KEY`: from the Cashfree dashboard, under Developers, API
  Keys, in the test environment.
- `CASHFREE_ENV`: `sandbox`. Only the exact word `production` takes real money, with production keys.

Like the Supabase settings, set them before `next build`. When deployed, also set `APP_URL` to the
site's https address. Cashfree will only open its checkout from a domain it has approved
(Developers, Whitelisting), which can take a day.

How an order is paid:

1. The server reads prices and stock from the database, takes the stock, saves an unpaid order and
   opens it at Cashfree. Nothing the browser says about money is trusted.
2. The shopper pays on Cashfree's page and is sent back to `/order-confirmation`.
3. The server asks Cashfree whether the order is `PAID`, and checks the amount. Only that marks it
   paid. The webhook, `/api/payments/cashfree/webhook`, makes the server ask even if the shopper
   never comes back. Cashfree can't reach `localhost`, so on your own machine only the return does,
   or **Check payment** on the order in the admin.

An unpaid order holds its stock for 30 minutes. Expired ones are released when the next checkout
starts. Refunds are made in Cashfree's dashboard: cancelling a paid order puts the stock back and
marks it "refund due" until an admin marks it refunded.

## Picture uploads

Adding a product or category in the admin uploads its picture to Supabase Storage. Set these in
`.env.local`, then restart the server (see `.env.example`):

- `SUPABASE_URL`: the project's address.
- `SUPABASE_SECRET_KEY`: from Project Settings, API Keys. **It can do anything in the project.** Only
  the server reads it. Never commit it or give it a `NEXT_PUBLIC_` name.

Set `SUPABASE_URL` before building: Next.js reads it then to allow pictures from that address.

A picture must be JPEG, PNG or WebP, 4 MB at most, and 500 to 8000 pixels on each side. The server
reads the file itself rather than trusting its name, refuses animated and damaged files, and saves a
new WebP copy no larger than 2000 pixels, without the original's location or camera data. The limits
are in `src/lib/images.ts`; after changing the size limit, run `npm run storage:setup` again and
check `serverActions.bodySizeLimit` in `next.config.ts`.

## Profile pictures

Signed-in users pick one of ten pictures at `/account/details`; there are no uploads. The files in
`public/assets/avatars` are cut from `public/photos/avater-group-e-comm.png`. To cut them again after
the sheet changes (needs Python 3 and Pillow: `pip install pillow`):

```bash
python3 scripts/cut-avatars.py
```

A saved choice is a file name, so keep each face in its place on the sheet. To add or move one,
update `src/lib/avatars.ts` too.

## Database

Supabase Postgres, through Prisma 8 (a release candidate, so the Prisma packages are pinned or
pre-release; read `node_modules/@prisma/orm-postgres/skills/prisma-8` before changing them). The app
uses it for accounts only so far.

Set `DATABASE_URL` and `DIRECT_URL` in `.env.local`. The schema is `src/prisma/contract.prisma`.

Connections use verified TLS against Supabase's public certificate in `certs/` (see
`src/prisma/tls.ts`). Run Prisma commands from the project root. When you deploy, make sure the
certificate file ships with the server.

1. `npm run db:emit` after editing the schema.
2. `npm run db:plan -- --name what-changed` to write a migration into `migrations/`. Review it.
3. `npm run db:preview`, then `npm run db:migrate` to apply it.

Give every new model `@@rls`. Without it, anyone with the project's publishable key can read and
change the table through Supabase's Data API. Supabase also grants `anon` and `authenticated` every
permission on a new table. Before applying its migration, add the `revokeApiRoles` step (copy it
from `migrations/app/20261130T0952_add_users/migration.ts`), then regenerate the package with
`node migrations/app/<folder>/migration.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
