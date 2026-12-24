export interface IGetUserCouponsQuery {
  page: number;
  limit: number;
  /** Only coupons the current balance covers. */
  redeemable_only?: boolean;
}

/** GET /user/coupons item. */
export interface IUserCoupon {
  id: string;
  title: string;
  description: string | null;
  points_cost: number;
  can_redeem: boolean;
  /** How many more points are needed; 0 when the coupon can be redeemed. */
  points_short: number;
}

/** ACTIVE = redeemed, still to be shown at the cashier. USED = marked as used by the cashier. */
export type RedemptionStatus = "ACTIVE" | "USED";

export interface IGetUserRedemptionsQuery {
  page: number;
  limit: number;
  status?: RedemptionStatus;
}

/** GET /user/redemptions item: a coupon the member redeemed ("kupon saya"). */
export interface IUserRedemption {
  id: string;
  /** What the cashier asks for. */
  code: string;
  status: RedemptionStatus;
  points_spent: number;
  created_at: string;
  used_at: string | null;
  coupon: { id: string; title: string; description: string | null };
}

/** POST /user/coupons/:id/redeem */
export interface IRedeemCouponResponse {
  redemption: {
    id: string;
    code: string;
    status: RedemptionStatus;
    points_spent: number;
    created_at: string;
    couponId: string;
    coupon: { id: string; title: string; points_cost: number };
  };
  balance: { points: number; seasonal_points: number };
}
