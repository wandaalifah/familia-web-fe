"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiCancelNotificationBroadcast,
  apiCreateNotification,
} from "../../../api/admin/notifications/list";
import { ICreateNotificationRequest } from "@/src/interfaces/admin/notifications/list";
import { isApiError } from "@/src/utils/common/server-action";
import { ADMIN_NOTIFICATIONS_KEY } from "../../../query/admin/notifications/list";

const useInvalidateNotifications = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: [ADMIN_NOTIFICATIONS_KEY] });
};

export const useCreateNotificationMutation = () => {
  const invalidate = useInvalidateNotifications();

  return useMutation({
    meta: {
      successMessage: (result: { recipients: number } | undefined) =>
        result
          ? `Notification scheduled for ${result.recipients.toLocaleString()} recipient${result.recipients === 1 ? "" : "s"}.`
          : "Notification scheduled.",
    },
    mutationFn: async (body: ICreateNotificationRequest) => {
      const response = await apiCreateNotification(body);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};

export const useCancelNotificationBroadcastMutation = () => {
  const invalidate = useInvalidateNotifications();

  return useMutation({
    meta: {
      successMessage: (result: { cancelled: number } | undefined) =>
        result
          ? `Cancelled ${result.cancelled.toLocaleString()} scheduled notification${result.cancelled === 1 ? "" : "s"}.`
          : "Scheduled notification cancelled.",
    },
    mutationFn: async (broadcastId: string) => {
      const response = await apiCancelNotificationBroadcast(broadcastId);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};
