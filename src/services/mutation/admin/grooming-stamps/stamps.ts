"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiCreateManualStamp,
  apiMarkRewardUsed,
  apiVoidStamp,
} from "../../../api/admin/grooming-stamps/stamps";
import { REDEMPTION_LIST_KEY } from "../../../query/admin/coupons/list";
import { ADMIN_STAMPS_KEY } from "../../../query/admin/grooming-stamps/stamps";
import { USER_STAMPS_KEY } from "../../../query/user/grooming-stamps";
import {
  ICreateManualStampRequest,
  IVoidStampRequest,
} from "@/src/interfaces/admin/grooming-stamps/stamps";
import { isApiError } from "@/src/utils/common/server-action";
import { readServerMessage } from "@/src/utils/medical/batch-errors";

// The generic `error` field is only "Bad Request"; the real reason is in `message`
const failureMessage = (response: {
  error?: { data?: unknown; message?: string };
}): string => readServerMessage(response.error?.data, response.error?.message ?? "");

const useRefreshStamps = () => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [ADMIN_STAMPS_KEY] }),
      queryClient.invalidateQueries({ queryKey: [USER_STAMPS_KEY] }),
      queryClient.invalidateQueries({ queryKey: [REDEMPTION_LIST_KEY] }),
    ]);
};

export const useCreateManualStampMutation = () => {
  const refresh = useRefreshStamps();

  return useMutation({
    meta: { successMessage: "Stamp added." },
    mutationFn: async (body: ICreateManualStampRequest) => {
      const response = await apiCreateManualStamp(body);

      if (isApiError(response)) {
        throw new Error(failureMessage(response));
      }

      return response.data;
    },
    onSuccess: refresh,
  });
};

export const useVoidStampMutation = () => {
  const refresh = useRefreshStamps();

  return useMutation({
    meta: { successMessage: "Stamp voided." },
    mutationFn: async (vars: { id: string; body: IVoidStampRequest }) => {
      const response = await apiVoidStamp(vars.id, vars.body);

      if (isApiError(response)) {
        throw new Error(failureMessage(response));
      }

      return response.data;
    },
    onSuccess: refresh,
  });
};

export const useMarkRewardUsedMutation = () => {
  const refresh = useRefreshStamps();

  return useMutation({
    meta: { successMessage: "Voucher marked as used." },
    mutationFn: async (redemptionId: string) => {
      const response = await apiMarkRewardUsed(redemptionId);

      if (isApiError(response)) {
        throw new Error(failureMessage(response));
      }

      return response.data;
    },
    onSuccess: refresh,
  });
};
