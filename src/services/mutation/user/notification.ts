"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiMarkAllNotificationsRead,
  apiMarkNotificationRead,
} from "../../api/user/notification";
import {
  UNREAD_NOTIFICATIONS_KEY,
  USER_NOTIFICATIONS_KEY,
} from "../../query/user/notification";
import { IUserNotification } from "@/src/interfaces/user/notification";
import { isApiError } from "@/src/utils/common/server-action";

// Refetch both the list and the unread badge so the UI shows server-confirmed state
const useInvalidateNotifications = () => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [USER_NOTIFICATIONS_KEY] }),
      queryClient.invalidateQueries({ queryKey: [UNREAD_NOTIFICATIONS_KEY] }),
    ]);
};

interface NotificationListCache {
  items: IUserNotification[];
  pagination: unknown;
}

// Marks one notification read in every cached list and lowers the badge immediately
export const useMarkNotificationReadMutation = () => {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateNotifications();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiMarkNotificationRead(id);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response;
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: [USER_NOTIFICATIONS_KEY] });
      await queryClient.cancelQueries({ queryKey: [UNREAD_NOTIFICATIONS_KEY] });

      const target = queryClient
        .getQueriesData<NotificationListCache>({ queryKey: [USER_NOTIFICATIONS_KEY] })
        .flatMap(([, data]) => data?.items ?? [])
        .find((item) => item.id === id);
      if (!target || target.is_read) return;

      queryClient.setQueriesData<NotificationListCache>(
        { queryKey: [USER_NOTIFICATIONS_KEY] },
        (data) =>
          data && {
            ...data,
            items: data.items.map((item) =>
              item.id === id
                ? { ...item, is_read: true, read_at: new Date().toISOString() }
                : item,
            ),
          },
      );
      queryClient.setQueryData<number>([UNREAD_NOTIFICATIONS_KEY], (count) =>
        Math.max((count ?? 1) - 1, 0),
      );
    },
    // Roll back to the server state on failure, and confirm it on success
    onSettled: invalidate,
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const invalidate = useInvalidateNotifications();

  return useMutation({
    meta: { successMessage: "All notifications marked as read." },
    mutationFn: async () => {
      const response = await apiMarkAllNotificationsRead();

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response;
    },
    onSuccess: invalidate,
  });
};
