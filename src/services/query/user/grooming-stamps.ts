"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGetMyStamps } from "../../api/user/grooming-stamps";
import { isApiError } from "@/src/utils/common/server-action";

export const USER_STAMPS_KEY = "user-grooming-stamps";

// The signed-in member's own stamp card
export const useMyStampsQuery = () => {
  return useQuery({
    queryKey: [USER_STAMPS_KEY],
    queryFn: async () => {
      const response = await apiGetMyStamps();

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};
