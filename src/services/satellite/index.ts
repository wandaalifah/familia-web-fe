import axios from "axios";
import qs from "qs";
import { clearSession, getSession, setSession } from "../session/session";
import { env } from "../config/env";
import { describeApiError } from "@/src/utils/common/api-log";
import { isRefreshRejected } from "@/src/utils/common/auth-refresh";
import { apiRefreshToken } from "../api/login/user";
import {
  getLoginPathByScope,
  redirectToLogin,
} from "@/src/utils/common/auth-redirect";
import type { SessionScope } from "@/src/interfaces/global/session-scope";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Which session to use for paths that do not imply one (the /auth/* endpoints). */
    sessionScope?: SessionScope;
  }
}

const resolveSessionScope = (config?: {
  url?: string;
  sessionScope?: SessionScope;
}): SessionScope | undefined => {
  if (config?.sessionScope) return config.sessionScope;
  if (config?.url?.startsWith("/admin/")) return "admin";
  if (config?.url?.startsWith("/user/")) return "member";
  return undefined;
};

const REFRESH_UNAVAILABLE_MESSAGE: Record<SessionScope, string> = {
  admin: "The server could not be reached. Please try again.",
  member: "Server sedang tidak bisa dihubungi. Silakan coba lagi.",
};

export const api = axios.create({
  baseURL: env.API.URL,
  withCredentials: true,
  headers: {
    apikey: env.API.KEY,
    "X-Content-Type-Options": "nosniff",
    "X-XSS-Protection": "1; mode=block",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "X-Frame-Options": "SAMEORIGIN",
  },
  paramsSerializer: (params) => {
    return qs.stringify(params, {
      arrayFormat: "repeat",
    });
  },
});

// ── Error logging interceptor ───────────────────────────────────────────────
api.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    console.error(`[API ERR] ${describeApiError(error)}`);
    return Promise.reject(error);
  },
);
// ─────────────────────────────────────────────────────────────────────────────

api.interceptors.request.use(
  async function (config) {
    const scope = resolveSessionScope(config);
    const session = scope ? await getSession(scope) : undefined;
    // Only attach a token when one exists — never send "Bearer undefined"
    if (session?.accessToken) {
      config.headers["Authorization"] = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  async function onFulfilled(response) {
    return response;
  },
  async function onRejected(error) {
    const requestUrl: string = error.config?.url ?? "";
    const isRefreshTokenRequest = requestUrl.includes("/refresh-token");
    const isCredentialRequest =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");
    const status = error.response?.status;

    // Non-auth errors are passed through untouched
    if (status !== 401 && status !== 403) {
      throw error;
    }

    // A 401/403 from login/register means invalid credentials, not an expired
    // session — surface the error to the caller so the form can show it
    // instead of refreshing the token or redirecting back to the login page.
    if (isCredentialRequest) {
      throw error;
    }

    // A request without a session has nothing to refresh or clear
    const scope = resolveSessionScope(error.config);
    if (!scope) {
      throw error;
    }

    // Only this scope's session is touched; the other one stays signed in
    const session = await getSession(scope);
    const loginPath = getLoginPathByScope(scope);

    // Handle 403 (refresh token expired) or 401/403 on refresh endpoint
    if (status === 403 || (status === 401 && isRefreshTokenRequest)) {
      if (typeof globalThis.window !== "undefined") {
        redirectToLogin(loginPath);
        return new Promise(() => {}); // Prevent further execution
      }
      await clearSession(scope);
      throw error;
    }

    // Handle 401 (access token expired) - try to refresh
    // Check if we've already tried refreshing for this request
    if (error.config._hasRefreshed) {
      if (typeof globalThis.window !== "undefined") {
        redirectToLogin(loginPath);
      }
      await clearSession(scope);
      throw error;
    }

    // Signs this scope out; only for a session that can no longer be renewed
    const endSession = async () => {
      if (typeof globalThis.window !== "undefined") {
        redirectToLogin(loginPath);
      }
      await clearSession(scope);
      // Attach the resolved login path so client-side handling (isApiError)
      // can still redirect after the session cookies have been cleared.
      return Object.assign(new Error("refresh token expired"), { loginPath });
    };

    if (!session.refreshToken) {
      throw await endSession();
    }

    let res;
    try {
      res = await apiRefreshToken(session.refreshToken, scope);
    } catch (failure) {
      if (isRefreshRejected(failure)) {
        throw await endSession();
      }
      // Server or network trouble: keep the session so the user can retry
      throw new Error(REFRESH_UNAVAILABLE_MESSAGE[scope]);
    }

    if (!res?.access_token || !res?.refresh_token) {
      throw await endSession();
    }

    await setSession(
      { accessToken: res.access_token, refreshToken: res.refresh_token },
      scope,
    );
    // retry the request with flag to prevent infinite loop
    return api.request({ ...error.config, _hasRefreshed: true });
  },
);
