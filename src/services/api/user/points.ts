"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IGetPointsHistoryQuery,
  IPointsHistoryItem,
  IPointsSummary,
} from "@/src/interfaces/user/points";
import { api } from "../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

// Spendable balance, tier and progress of the logged-in member
export const apiGetPointsSummary = async () => {
  try {
    const response = await api.get<IGlobalResponseDto<IPointsSummary>>(
      "/user/points",
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

export const apiGetPointsHistory = async (query: IGetPointsHistoryQuery) => {
  try {
    const response = await api.get<IGlobalResponseDto<IPointsHistoryItem[]>>(
      "/user/points/history",
      { params: query },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};
