import { ILoginUserRequest } from "@/src/interfaces/user/login";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiLoginUser, apiLogoutUser } from "../../api/login/user";
import { isApiError } from "@/src/utils/common/server-action";
import { setSession } from "../../session/session";
import { isAdminToken } from "@/src/utils/common/token-role";
import type { SessionScope } from "@/src/interfaces/global/session-scope";

// Login User
export const useLoginUserMutation = (scope: SessionScope) => {
  return useMutation({
    mutationFn: async (body: ILoginUserRequest) => {
      const response = await apiLoginUser(body);
      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }
      // Store tokens in cookies
      if (response.status && response.data) {
        if (scope === "admin" && !isAdminToken(response.data.access_token)) {
          throw new Error("This account does not have admin access.");
        }
        await setSession({
          accessToken: response.data.access_token,
          refreshToken: response.data.refresh_token,
        }, scope);
      }
      return response;
    },
  });
};

export const useLogoutUserMutation = (scope: SessionScope) => {
  const queryclient = useQueryClient();
  return useMutation({
    meta: {
      successMessage:
        scope === "admin" ? "You have been logged out." : "Anda telah keluar dari akun.",
    },
    mutationFn: async () => {
      const response = await apiLogoutUser(scope);
      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }
      return response;
    },
    // clear all query client cache when logout, even if the API call failed:
    // the session cookies are removed either way
    onSettled: () => {
      queryclient.clear();
    },
  });
};
