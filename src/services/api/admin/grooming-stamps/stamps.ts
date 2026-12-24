"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IAdminStampItem,
  IAdminStampProgress,
  ICreateManualStampRequest,
  ICreateManualStampResponse,
  IVoidStampRequest,
} from "@/src/interfaces/admin/grooming-stamps/stamps";
import { api } from "../../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

export const apiGetOwnerStamps = async (userId: string) => {
  try {
    const response = await api.get<IGlobalResponseDto<IAdminStampProgress>>(
      `/admin/grooming-stamps/owner/${encodeURIComponent(userId)}`,
    );

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};

export const apiCreateManualStamp = async (body: ICreateManualStampRequest) => {
  try {
    const response = await api.post<
      IGlobalResponseDto<ICreateManualStampResponse>
    >("/admin/grooming-stamps", body);

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};

export const apiVoidStamp = async (id: string, body: IVoidStampRequest) => {
  try {
    const response = await api.post<IGlobalResponseDto<IAdminStampItem>>(
      `/admin/grooming-stamps/${encodeURIComponent(id)}/void`,
      body,
    );

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};

// Marks the reward voucher as used at the cashier (existing coupon redemption endpoint)
export const apiMarkRewardUsed = async (redemptionId: string) => {
  try {
    const response = await api.patch<IGlobalResponseDto<unknown>>(
      `/admin/reward/redemptions/${encodeURIComponent(redemptionId)}/use`,
    );

    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
};
