"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGetUserCoupons } from "../../api/user/coupons";
import { IGetUserCouponsQuery } from "@/src/interfaces/user/coupons";
import { isApiError } from "@/src/utils/common/server-action";

export const USER_COUPONS_KEY = "user-coupons";

export const useUserCouponsQuery = (query: IGetUserCouponsQuery) => {
  return useQuery({
    queryKey: [USER_COUPONS_KEY, query],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetUserCoupons(query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};
