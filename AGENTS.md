<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Keep checks proportional

Not every task needs a full verification pass, and each extra check costs tokens. Match the check to
what could break:

| Change | Check |
| --- | --- |
| Docs, comments, copy | Read the diff. Run nothing |
| Config or scripts | Run only the tool or script that changed |
| Styling or layout | Typecheck, lint the changed files, one screenshot each at desktop and phone width |
| Component or page behaviour | Typecheck, lint the changed files, one focused check of that behaviour |
| Auth, payments, permissions, database schema or data writes, server actions | Full: typecheck, lint, build and end-to-end checks on a temporary local database |

- Screenshot the dev server if one is already running. Don't copy the app, start a temporary database
  or write a browser test suite for anything above the last row.
- Run `npm run build` only for the last row, or when routes, Next config, caching or the line between
  server and client code changes.
- After a fix, rerun only the check that failed.
- Say briefly what was not checked. Do a fuller pass when the user asks for one.
- Whatever the check, never create test data in the Supabase project.
