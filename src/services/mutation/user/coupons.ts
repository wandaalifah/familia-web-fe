"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRedeemCoupon } from "../../api/user/coupons";
import { isApiError } from "@/src/utils/common/server-action";
import { readServerMessage } from "@/src/utils/common/api-error";
import { USER_COUPONS_KEY, USER_REDEMPTIONS_KEY } from "../../query/user/coupons";
import {
  USER_POINTS_HISTORY_KEY,
  USER_POINTS_KEY,
} from "../../query/user/points";

const INSUFFICIENT_POINTS_MESSAGE =
  "Poin Anda tidak mencukupi untuk penukaran kupon ini.";

// The API words this error in English; show the member a message they can read
const toMemberMessage = (serverMessage: string): string =>
  serverMessage.toLowerCase().includes("insufficient points")
    ? INSUFFICIENT_POINTS_MESSAGE
    : serverMessage;

export const useRedeemCouponMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Berhasil menukarkan kupon!" },
    mutationFn: async ({ couponId, idempotencyKey }: { couponId: string; idempotencyKey: string }) => {
      const response = await apiRedeemCoupon(couponId, idempotencyKey);

      if (isApiError(response)) {
        // The generic `error` field is only "Bad Request"; the real reason is in `message`
        throw new Error(
          toMemberMessage(readServerMessage(response.error?.data, response.error?.message)),
        );
      }

      return response.data;
    },
    // Also after a failure: a rejected redemption usually means the balance on screen was stale
    onSettled: () => {
      // The balance changed everywhere it is shown, and which coupons are affordable with it
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: [USER_COUPONS_KEY] }),
        queryClient.invalidateQueries({ queryKey: [USER_REDEMPTIONS_KEY] }),
        queryClient.invalidateQueries({ queryKey: [USER_POINTS_KEY] }),
        queryClient.invalidateQueries({ queryKey: [USER_POINTS_HISTORY_KEY] }),
        queryClient.invalidateQueries({ queryKey: ["user-profile"] }),
      ]);
    },
  });
};
