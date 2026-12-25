"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IGroomingOptions,
  IGroomingReport,
} from "@/src/interfaces/user/grooming-reports";
import { api } from "../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

// The id is the grooming medical record's id; 404 when it has no report or is not the member's
export const apiGetGroomingReport = async (medicalRecordId: string) => {
  try {
    const response = await api.get<IGlobalResponseDto<IGroomingReport>>(
      `/user/grooming-reports/detail/${encodeURIComponent(medicalRecordId)}`,
    );

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};

export const apiGetGroomingOptions = async () => {
  try {
    const response =
      await api.get<IGlobalResponseDto<IGroomingOptions>>("/grooming/options");

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};
