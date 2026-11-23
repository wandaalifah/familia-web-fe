"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGetAdminNotifications } from "../../../api/admin/notifications/list";
import { IGetListNotificationQuery } from "@/src/interfaces/admin/notifications/list";
import { isApiError } from "@/src/utils/common/server-action";

export const ADMIN_NOTIFICATIONS_KEY = "admin-notifications";

export const useAdminNotificationsQuery = (query: IGetListNotificationQuery) => {
  return useQuery({
    queryKey: [ADMIN_NOTIFICATIONS_KEY, query],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetAdminNotifications(query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};
