"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGetPointsHistory, apiGetPointsSummary } from "../../api/user/points";
import { IGetPointsHistoryQuery } from "@/src/interfaces/user/points";
import { isApiError } from "@/src/utils/common/server-action";

export const USER_POINTS_KEY = "user-points";
export const USER_POINTS_HISTORY_KEY = "user-points-history";

// Balance, tier and progress. A customer without membership gets a 404 here.
export const usePointsSummaryQuery = () => {
  return useQuery({
    queryKey: [USER_POINTS_KEY],
    queryFn: async () => {
      const response = await apiGetPointsSummary();

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};

export const usePointsHistoryQuery = (query: IGetPointsHistoryQuery) => {
  return useQuery({
    queryKey: [USER_POINTS_HISTORY_KEY, query],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetPointsHistory(query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};
