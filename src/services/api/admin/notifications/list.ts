"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IAdminNotification,
  ICancelBroadcastResponse,
  ICreateNotificationRequest,
  ICreateNotificationResponse,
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

export const apiCreateNotification = async (body: ICreateNotificationRequest) => {
  try {
    const response = await api.post<IGlobalResponseDto<ICreateNotificationResponse>>(
      "/admin/notifications/create",
      body,
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

// Removes every not-yet-delivered row of the broadcast; delivered rows are never touched.
export const apiCancelNotificationBroadcast = async (broadcastId: string) => {
  try {
    const response = await api.delete<IGlobalResponseDto<ICancelBroadcastResponse>>(
      `/admin/notifications/broadcast/${encodeURIComponent(broadcastId)}`,
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};
