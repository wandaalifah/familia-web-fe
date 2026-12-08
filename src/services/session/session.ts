"use server";

import { IUserData } from "@/src/interfaces/global/pagination/session";
import type { SessionScope } from "@/src/interfaces/global/session-scope";
import { ITokenResponse } from "@/src/interfaces/user/login";
import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";

const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

// Cookies from before the admin/member split; removed on the next login or logout.
const LEGACY_COOKIE_NAMES = ["access_token", "refresh_token"];

// Server actions are callable with any argument, so the scope is checked before
// it becomes part of a cookie name.
const getCookieNames = (scope: SessionScope) => {
  if (scope !== "admin" && scope !== "member") {
    throw new Error("Invalid session scope");
  }
  return {
    access: `${scope}_access_token`,
    refresh: `${scope}_refresh_token`,
  };
};

export const setSession = async (token: ITokenResponse, scope: SessionScope) => {
  const names = getCookieNames(scope);
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
  cookieStore.set(names.access, token.accessToken, options);
  cookieStore.set(names.refresh, token.refreshToken, options);
  LEGACY_COOKIE_NAMES.forEach((name) => cookieStore.delete(name));
};

export const getSession = async (scope: SessionScope) => {
  const names = getCookieNames(scope);
  const cookieStore = await cookies();
  return {
    accessToken: cookieStore.get(names.access)?.value,
    refreshToken: cookieStore.get(names.refresh)?.value,
  };
};

export const getUserData = async (scope: SessionScope) => {
  const token = await getSession(scope);

  const decoded: IUserData = jwtDecode(token.accessToken!);

  return decoded;
};

export const clearSession = async (scope: SessionScope) => {
  const names = getCookieNames(scope);
  const cookieStore = await cookies();
  [names.access, names.refresh, ...LEGACY_COOKIE_NAMES].forEach((name) =>
    cookieStore.delete(name),
  );
};

export const setNeedUpdatePassword = async () => {
  const cookieStore = await cookies();
  cookieStore.set("need_update_password", "true", {
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
};

export const getNeedUpdatePassword = async () => {
  const cookieStore = await cookies();
  const needUpdatePassword = cookieStore.get("need_update_password");
  return needUpdatePassword?.value === "true";
};

export const clearNeedUpdatePassword = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("need_update_password");
};

export const isTokenExpired = async (token: string): Promise<boolean> => {
  if (!token) {
    return true;
  }

  const decoded: IUserData = jwtDecode(token);
  const expirationTimeSeconds = decoded.exp;

  if (!expirationTimeSeconds) {
    return false;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);

  return nowSeconds >= expirationTimeSeconds;
};
