"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGetOwnerStamps } from "../../../api/admin/grooming-stamps/stamps";
import { isApiError } from "@/src/utils/common/server-action";

export const ADMIN_STAMPS_KEY = "admin-grooming-stamps";

// An owner's stamp card with voided stamps; a 404 means the owner has no membership
export const useOwnerStampsQuery = (userId: string | undefined) => {
  return useQuery({
    queryKey: [ADMIN_STAMPS_KEY, userId],
    enabled: Boolean(userId),
    retry: false,
    // Another admin may have changed the card since it was last opened
    staleTime: 0,
    queryFn: async () => {
      const response = await apiGetOwnerStamps(userId as string);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};
