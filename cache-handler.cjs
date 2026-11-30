/**
 * Next.js's own "use cache" store, with one fix, so that an admin's change shows
 * in the shop at once.
 *
 * In Next.js 16.4.6 a cached entry is stamped with performance.now(), but the
 * time its tag is cleared ends up recorded with Date.now()
 * (incremental-cache/file-system-cache.js overwrites it). The two clocks drift
 * apart, by seconds under WSL2. An entry made shortly before a change then looks
 * newer than the change and is kept until its next timed refresh.
 *
 * This notes each clear on the same clock as the entries. After upgrading
 * Next.js, see whether it is still needed: remove it and `cacheHandlers` in
 * next.config.ts, leave the server running for a few minutes, then change a
 * delivery price and reload /delivery.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const {
  createDefaultCacheHandler,
} = require("next/dist/server/lib/cache-handlers/default");

// Next.js's default size
const store = createDefaultCacheHandler(50 * 1024 * 1024);
const entryClock = () => performance.timeOrigin + performance.now();
const clearedAt = new Map();

module.exports = {
  set: (key, entry) => store.set(key, entry),
  refreshTags: () => store.refreshTags(),
  getExpiration: (tags) => store.getExpiration(tags),

  async get(key, softTags) {
    const entry = await store.get(key, softTags);
    const outdated = entry?.tags.some(
      (tag) => clearedAt.get(tag) > entry.timestamp,
    );
    return outdated ? undefined : entry;
  },

  updateTags(tags, durations) {
    // updateTag, and revalidateTag with { expire: 0 }, drop the old entry at
    // once; longer durations let it be served while a new one is made
    if (!durations || durations.expire === 0) {
      const now = entryClock();
      for (const tag of tags) clearedAt.set(tag, now);
    }
    return store.updateTags(tags, durations);
  },
};
