"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import { IStampProgress } from "@/src/interfaces/user/grooming-stamps";
import { api } from "../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

export const apiGetMyStamps = async () => {
  try {
    const response =
      await api.get<IGlobalResponseDto<IStampProgress>>("/user/grooming-stamps");

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};
