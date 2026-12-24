export interface IGetListTierQuery {
  page: number;
  limit: number;
  sort_by?: "created_at" | "name" | "level" | "required_points";
  sort_order?: "asc" | "desc";
  search_by?: "name" | "description";
  search?: string;
}

/** One entry of a tier's benefit list, as the API stores it. */
export interface ITierBenefit {
  code?: string;
  label: string;
  /** Rupiah value of a reward or voucher, when it has one. */
  amount_idr?: number;
  discount_percent?: number;
  /** How often it can be used: "monthly", "yearly" or "once". */
  frequency?: string;
  [key: string]: unknown;
}

export interface ITier {
  id: string;
  name: string;
  description: string;
  level: number;
  required_points: number;
  benefits?: unknown;
  created_at: Date | string;
  updated_at: Date | string;
  _count: {
    memberships: number;
  };
}

export interface ITierMember {
  id: string;
  points: number;
  seasonal_points: number;
  users: {
    id: string;
    email: string;
    phone: string;
    first_name: string;
    last_name: string;
  };
}

export interface ITierDetail extends ITier {
  memberships: ITierMember[];
}

export interface ICreateTierRequest {
  name: string;
  description?: string;
  level: number;
  required_points?: number;
  benefits?: ITierBenefit[];
}

export interface IUpdateTierRequest {
  name?: string;
  description?: string;
  level?: number;
  required_points?: number;
  benefits?: ITierBenefit[];
  resync_members?: boolean;
}

export interface IUpdateTierResponse extends ITier {
  resync?: {
    evaluated: number;
    changed: number;
  };
}

export interface IDeleteTierResponse extends ITier {
  affected_members: number;
  warning: string | null;
}
