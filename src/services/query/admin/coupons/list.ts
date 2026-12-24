"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  apiGetCouponDetail,
  apiGetCouponList,
  apiGetRedemptionByCode,
  apiGetRedemptionList,
} from "../../../api/admin/coupons/list";
import {
  IGetListCouponQuery,
  IGetListRedemptionQuery,
} from "@/src/interfaces/admin/coupons/list";
import { isApiError } from "@/src/utils/common/server-action";
import { readServerMessage } from "@/src/utils/common/api-error";

export const COUPON_LIST_KEY = "admin-coupon-list";
export const REDEMPTION_LIST_KEY = "admin-redemption-list";
export const REDEMPTION_CODE_KEY = "admin-redemption-code";

export const useCouponListQuery = (query: IGetListCouponQuery) => {
  return useQuery({
    queryKey: [COUPON_LIST_KEY, query],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetCouponList(query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};

export const useCouponDetailQuery = (id?: string) => {
  return useQuery({
    queryKey: [COUPON_LIST_KEY, "detail", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await apiGetCouponDetail(id!);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};

export const useRedemptionListQuery = (query: IGetListRedemptionQuery) => {
  return useQuery({
    queryKey: [REDEMPTION_LIST_KEY, query],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetRedemptionList(query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};

// Looks a voucher up by its code. Only runs once the cashier submitted a code, and a missing
// code (404) is an expected answer, not something to retry.
export const useRedemptionByCodeQuery = (code: string) => {
  return useQuery({
    queryKey: [REDEMPTION_CODE_KEY, code],
    enabled: code.trim() !== "",
    retry: false,
    // The cashier sees the reason inline, so no error toast
    meta: { silentError: true },
    queryFn: async () => {
      const response = await apiGetRedemptionByCode(code);

      if (isApiError(response)) {
        throw new Error(readServerMessage(response.error?.data, response.error?.message));
      }

      return response.data;
    },
  });
};
