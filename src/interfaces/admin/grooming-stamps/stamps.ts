import {
  IStampItem,
  IStampProgress,
} from "@/src/interfaces/user/grooming-stamps";

/** A stamp as the admin sees it, with the audit fields. */
export interface IAdminStampItem extends IStampItem {
  note: string | null;
  /** Set when the stamp was voided; voided stamps do not count. */
  voided_at: string | null;
}

/** GET /admin/grooming-stamps/owner/:userId */
export interface IAdminStampProgress extends Omit<IStampProgress, "stamps"> {
  stamps: IAdminStampItem[];
}

/** POST /admin/grooming-stamps */
export interface ICreateManualStampRequest {
  userId: string;
  /** ISO date-time; defaults to now and must not be before the membership started. */
  earned_at?: string;
  /** Why it was added; required. */
  note: string;
}

export interface ICreateManualStampResponse extends IAdminStampItem {
  /** True when this stamp completed the card and issued the free grooming. */
  reward_issued: boolean;
}

/** POST /admin/grooming-stamps/:id/void */
export interface IVoidStampRequest {
  /** Why it was voided; required. */
  note: string;
}
