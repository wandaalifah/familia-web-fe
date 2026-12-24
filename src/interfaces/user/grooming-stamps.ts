export type StampSource = "RECORD" | "MANUAL";
export type StampRewardStatus = "ACTIVE" | "USED";

export interface IStampItem {
  id: string;
  /** When the grooming happened (the record's date, not when it was entered). */
  earned_at: string;
  source: StampSource;
}

/** The free grooming voucher; it never expires. */
export interface IStampReward {
  redemption_id: string;
  /** Shown to the cashier. */
  code: string | null;
  status: StampRewardStatus;
  issued_at: string;
  used_at: string | null;
}

/** GET /user/grooming-stamps */
export interface IStampProgress {
  /** Stamps needed for the free grooming. */
  target: number;
  /** Valid stamps, never above `target`. */
  count: number;
  remaining: number;
  /** The first membership year; null when the customer has no membership. */
  window: { start: string; end: string; is_open: boolean } | null;
  /** Null until the last stamp is in. */
  reward: IStampReward | null;
  /** Every valid stamp, which can be more than `target`. */
  stamps: IStampItem[];
}
