export type PointTransactionType = "EARNED" | "REDEEMED" | "ADJUSTMENT";

export interface IUserTier {
  id: string;
  name: string;
  description: string | null;
  level: number;
  required_points: number;
  /** Structured list of benefits; the server does not fix its shape. */
  benefits: unknown;
}

export interface INextTier {
  id: string;
  name: string;
  level: number;
  required_points: number;
  points_needed: number;
}

export interface IPointsLedgerSummary {
  earned: number;
  redeemed: number;
  adjustment: number;
  net_change: number;
}

/** GET /user/points */
export interface IPointsSummary {
  points: number;
  seasonal_points: number;
  member_since: string;
  tier: IUserTier | null;
  /** Null at the highest tier. */
  next_tier: INextTier | null;
  /** 0-100, rounded down: 100 only when the next tier is reached. */
  progress_percent: number;
  summary: IPointsLedgerSummary;
}

export interface IGetPointsHistoryQuery {
  page: number;
  limit: number;
  type?: PointTransactionType;
}

/** GET /user/points/history item; `amount` is signed (negative = spent). */
export interface IPointsHistoryItem {
  id: string;
  membershipId: string;
  amount: number;
  type: PointTransactionType;
  description: string | null;
  reference_id: string | null;
  created_at: string;
}
