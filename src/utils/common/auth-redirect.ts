import type { SessionScope } from "@/src/interfaces/global/session-scope";

// Login page per role: admins sign in at /admin/login, customers at /member
const ADMIN_LOGIN_PATH = "/admin/login";
const CUSTOMER_LOGIN_PATH = "/member";

export const getLoginPathByScope = (scope: SessionScope): string =>
  scope === "admin" ? ADMIN_LOGIN_PATH : CUSTOMER_LOGIN_PATH;

/**
 * Client-only redirect to the role's login page, keeping the current path as
 * `redirectTo` so the user can continue where they left off after logging in.
 */
export const redirectToLogin = (loginPath: string = CUSTOMER_LOGIN_PATH) => {
  if (typeof globalThis.window === "undefined") {
    return;
  }

  const currentPath = globalThis.window.location.pathname;
  // The admin area always signs in at /admin/login.
  const isAdminArea =
    currentPath === "/admin" || currentPath.startsWith("/admin/");
  const targetPath = isAdminArea ? ADMIN_LOGIN_PATH : loginPath;

  // Already on the login page: avoid a redirect loop.
  if (currentPath === targetPath) {
    return;
  }

  globalThis.window.location.replace(
    `${targetPath}?redirectTo=${encodeURIComponent(currentPath)}`,
  );
};
