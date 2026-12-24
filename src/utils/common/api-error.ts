/**
 * The message the server wrote for an error. The generic `error` field of a failed request
 * is only the status text ("Bad Request", "Conflict"), so the readable reason is in `message`.
 */
export const readServerMessage = (body: unknown, fallback: string): string =>
  typeof body === "object" &&
  body !== null &&
  typeof (body as { message?: unknown }).message === "string"
    ? (body as { message: string }).message
    : fallback;
