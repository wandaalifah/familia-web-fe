import { jwtDecode } from "jwt-decode";

/**
 * True when the token's `role` (or `role_id`) claim names an admin. The signature
 * is not verified here, so the API remains the place that enforces access.
 */
export const isAdminToken = (token: string): boolean => {
  try {
    const { role, role_id } = jwtDecode<{ role?: unknown; role_id?: unknown }>(token);
    return String(role ?? role_id ?? "").toLowerCase().includes("admin");
  } catch {
    return false;
  }
};
