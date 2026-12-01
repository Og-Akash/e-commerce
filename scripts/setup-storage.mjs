/**
 * Makes the Supabase Storage bucket for uploaded pictures, or resets its limits.
 *
 *   npm run storage:setup
 *
 * The bucket is public to view. It gets no policies, so Supabase refuses uploads
 * and deletions from the browser's keys; the app's server uses the secret key.
 * As a second guard, the bucket only takes WebP files up to 4 MB, which is what
 * the server makes from an upload.
 */
import { Client } from "pg";
import { IMAGE_BUCKET, IMAGE_MAX_BYTES } from "../src/lib/images.ts";
import { verifiedUrl } from "../src/prisma/tls.ts";

let client;
try {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("DIRECT_URL or DATABASE_URL is not set.");
  client = new Client({ connectionString: verifiedUrl(url) });
  await client.connect();

  const { rows } = await client.query(
    "select to_regclass('storage.buckets') is not null as present",
  );
  if (!rows[0].present) {
    throw new Error("This database has no Supabase Storage.");
  }
  const result = await client.query(
    `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
     values ($1, $1, true, $2, array['image/webp'])
     on conflict (id) do update set
       public = excluded.public,
       file_size_limit = excluded.file_size_limit,
       allowed_mime_types = excluded.allowed_mime_types
     returning public, file_size_limit, allowed_mime_types`,
    [IMAGE_BUCKET, IMAGE_MAX_BYTES],
  );
  console.log(`Bucket "${IMAGE_BUCKET}" is ready:`, result.rows[0]);
} catch (error) {
  console.error(`Storage setup failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client?.end();
}
