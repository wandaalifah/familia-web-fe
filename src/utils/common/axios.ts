import { isAxiosError } from "axios";
import { describeApiError } from "./api-log";
import { errorMessage } from "./server-action";

export const handleAxiosError = (error: unknown) => {
  // HTTP failures are already logged by the interceptor in services/satellite
  if (!isAxiosError(error)) {
    console.error(`[API ERR] ${describeApiError(error)}`);
  }
  return errorMessage(error);
};
