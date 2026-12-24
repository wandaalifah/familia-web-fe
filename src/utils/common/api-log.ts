import { isAxiosError } from "axios";

const MAX_MESSAGE_LENGTH = 200;

const readServerMessage = (data: unknown): string | undefined => {
  if (typeof data !== "object" || data === null) return undefined;

  const { error, message } = data as { error?: unknown; message?: unknown };
  return [error, message].find(
    (value): value is string => typeof value === "string",
  );
};

/**
 * One log line for a failed API call. An Axios error carries the request body
 * and the auth headers, so only the fields picked here may reach the logs.
 */
export const describeApiError = (error: unknown): string => {
  if (!isAxiosError(error)) {
    return error instanceof Error
      ? `${error.name}: ${error.message}`
      : "Unknown error";
  }

  const status = error.response?.status ?? error.code ?? "NO_RESPONSE";
  const method = (error.config?.method ?? "get").toUpperCase();
  const url = `${error.config?.baseURL ?? ""}${error.config?.url ?? ""}`;
  const message = readServerMessage(error.response?.data) ?? error.message;

  return `${status} ${method} ${url} - ${message.slice(0, MAX_MESSAGE_LENGTH)}`;
};
