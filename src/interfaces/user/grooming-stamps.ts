export type StampSource = "RECORD" | "MANUAL";
/** EXPIRED: still unused but past `expires_at`. */
export type StampRewardStatus = "ACTIVE" | "USED" | "EXPIRED";

export interface IStampItem {
  id: string;
  /** When the grooming happened (the record's date, not when it was entered). */
  earned_at: string;
  source: StampSource;
}

/** The free grooming voucher; it must be redeemed before `expires_at` (6 months after it was issued). */
export interface IStampReward {
  redemption_id: string;
  /** The membership year (1 = first) the voucher was earned in. */
  cycle: number;
  /** Shown to the cashier. */
  code: string | null;
  status: StampRewardStatus;
  issued_at: string;
  used_at: string | null;
  expires_at: string | null;
}

/** GET /user/grooming-stamps */
export interface IStampProgress {
  /** Stamps needed for the free grooming. */
  target: number;
  /** Valid stamps, never above `target`. */
  count: number;
  remaining: number;
  /** The running membership year (1 = first); null when the customer has no membership. */
  cycle: number | null;
  /** This year's card; `end` is where next year's card starts. Null without a membership. */
  window: { start: string; end: string } | null;
  /** Null until this year's last stamp is in. */
  reward: IStampReward | null;
  /** Free groomings from earlier years that are still unused, newest first. */
  unused_rewards: IStampReward[];
  /** Every valid stamp, which can be more than `target`. */
  stamps: IStampItem[];
}
