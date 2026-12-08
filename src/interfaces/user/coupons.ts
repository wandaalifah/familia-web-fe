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

/** POST /user/coupons/:id/redeem */
export interface IRedeemCouponResponse {
  redemption: {
    id: string;
    points_spent: number;
    created_at: string;
    couponId: string;
    coupon: { id: string; title: string; points_cost: number };
  };
  balance: { points: number; seasonal_points: number };
}
