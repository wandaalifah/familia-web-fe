"use client";

import { useQuery } from "@tanstack/react-query";
import {
  apiGetGroomingOptions,
  apiGetGroomingReport,
} from "../../api/user/grooming-reports";
import { isApiError } from "@/src/utils/common/server-action";

export const USER_GROOMING_REPORT_KEY = "user-grooming-report";
export const GROOMING_OPTIONS_KEY = "grooming-options";

// Loaded only while its dialog is open, one report per medical record
export const useGroomingReportQuery = (
  medicalRecordId: string | undefined,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: [USER_GROOMING_REPORT_KEY, medicalRecordId],
    enabled: Boolean(medicalRecordId) && enabled,
    queryFn: async () => {
      const response = await apiGetGroomingReport(medicalRecordId as string);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};

// The checklist labels almost never change, so one fetch per session is enough
export const useGroomingOptionsQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: [GROOMING_OPTIONS_KEY],
    enabled,
    staleTime: Infinity,
    queryFn: async () => {
      const response = await apiGetGroomingOptions();

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};
