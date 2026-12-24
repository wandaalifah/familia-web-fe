/** Answers from the refresh endpoint that mean the token itself is no good. */
const REJECTED_STATUSES = [400, 401, 403];

/**
 * Tells a rejected refresh token apart from a temporary failure (5xx, timeout,
 * network). `apiRefreshToken` throws `{ error: { status } }`.
 */
export const isRefreshRejected = (failure: unknown): boolean => {
  const status = (failure as { error?: { status?: number } } | null)?.error
    ?.status;
  return status !== undefined && REJECTED_STATUSES.includes(status);
};
