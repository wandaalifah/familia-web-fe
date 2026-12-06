export interface IGetListCouponQuery {
  page: number;
  limit: number;
  sort_by?: "created_at" | "title" | "points_cost";
  sort_order?: "asc" | "desc";
  search_by?: "title" | "description";
  search?: string;
  /** Only coupons that are (not) offered to customers. */
  is_active?: boolean;
}

// The endpoint also accepts search and startDate/endDate; the tab still filters those
// client-side over the loaded page.
/** ACTIVE = redeemed, not yet shown at the cashier. USED = marked as used by an admin. */
export type RedemptionStatus = "ACTIVE" | "USED";

export interface IGetListRedemptionQuery {
  page: number;
  limit: number;
  sort_by?: "created_at" | "points_spent";
  sort_order?: "asc" | "desc";
  userId?: string;
  couponId?: string;
  status?: RedemptionStatus;
}

export interface ICoupon {
  id: string;
  title: string;
  description: string;
  points_cost: number;
  /** Only active coupons are shown to and redeemable by customers. */
  is_active: boolean;
  created_at: string;
  updated_at: string;
  _count: {
    redemptions: number;
  };
}

interface RedemptionUser {
  id: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
}

interface RedemptionCouponRef {
  id: string;
  title: string;
  points_cost: number;
}

export interface IRedemption {
  id: string;
  /** Shown by the customer at the cashier; null on redemptions from before vouchers existed. */
  code: string | null;
  status: RedemptionStatus;
  used_at: string | null;
  /** Id of the admin who marked it as used. */
  used_by: string | null;
  points_spent: number;
  created_at: string;
  userId: string;
  couponId: string;
  users: RedemptionUser;
  coupon: RedemptionCouponRef;
}

export interface ICouponDetail extends ICoupon {
  redemptions: {
    id: string;
    points_spent: number;
    created_at: string;
    userId: string;
    couponId: string;
    users: RedemptionUser;
  }[];
}

export interface IRedeemCouponResponse {
  redemption: {
    id: string;
    code: string;
    status: RedemptionStatus;
    points_spent: number;
    created_at: string;
    userId: string;
    couponId: string;
  };
  balance: {
    points: number;
    seasonal_points: number;
  };
}
