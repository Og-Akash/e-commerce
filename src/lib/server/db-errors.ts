/** Which database rule refused a write, from anywhere in the error's causes. */
function hasState(error: unknown, state: string) {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ((e as { sqlState?: string }).sqlState === state) return true;
    if ((e as { code?: string }).code === state) return true;
  }
  return false;
}

export const isDuplicate = (error: unknown) => hasState(error, "23505");

/** Something else still points at the row, or the row pointed at is gone. */
export const isStillReferenced = (error: unknown) =>
  hasState(error, "23503") || hasState(error, "23001");
