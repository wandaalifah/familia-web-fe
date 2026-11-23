"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IAdminNotification,
  IGetListNotificationQuery,
} from "@/src/interfaces/admin/notifications/list";
import { api } from "../../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

// Every reminder sent to every customer (admin only).
export const apiGetAdminNotifications = async (
  query: IGetListNotificationQuery,
) => {
  try {
    const response = await api.get<IGlobalResponseDto<IAdminNotification[]>>(
      "/admin/notifications/list",
      { params: query },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};
