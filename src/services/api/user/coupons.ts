"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IGetUserCouponsQuery,
  IGetUserRedemptionsQuery,
  IRedeemCouponResponse,
  IUserCoupon,
  IUserRedemption,
} from "@/src/interfaces/user/coupons";
import { api } from "../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

export const apiGetUserCoupons = async (query: IGetUserCouponsQuery) => {
  try {
    const response = await api.get<IGlobalResponseDto<IUserCoupon[]>>(
      "/user/coupons",
      { params: query },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

// Spends the member's own points; the price is decided by the server
// The key makes a repeat (double click, retry) return the same voucher instead of spending twice
export const apiRedeemCoupon = async (couponId: string, idempotencyKey: string) => {
  try {
    const response = await api.post<IGlobalResponseDto<IRedeemCouponResponse>>(
      `/user/coupons/${encodeURIComponent(couponId)}/redeem`,
      undefined,
      { headers: { "Idempotency-Key": idempotencyKey } },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

// Coupons the member redeemed, with the code to show at the cashier
export const apiGetUserRedemptions = async (query: IGetUserRedemptionsQuery) => {
  try {
    const response = await api.get<IGlobalResponseDto<IUserRedemption[]>>(
      "/user/redemptions",
      { params: query },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};
