import type { IStampProgress } from "@/src/interfaces/user/grooming-stamps";

export type StampCardState =
  | "reward-ready"
  | "reward-used"
  | "in-progress"
  | "window-closed";

/** What the card tells the member; the reward wins over the window because it never expires. */
export const getStampCardState = (progress: IStampProgress): StampCardState => {
  if (progress.reward) {
    return progress.reward.status === "USED" ? "reward-used" : "reward-ready";
  }
  return progress.window?.is_open ? "in-progress" : "window-closed";
};

export type StampSlotKind =
  /** A stamp was earned. */
  | "collected"
  /** The empty slot that the next grooming fills. */
  | "next"
  /** The empty last slot, which stands for the free grooming. */
  | "reward"
  | "empty";

export interface IStampSlot {
  index: number;
  /** When this stamp was earned; null for an empty slot. */
  earnedAt: string | null;
  kind: StampSlotKind;
}

/** The card's fixed slots, filled from the oldest stamp; extra stamps beyond the target are not drawn. */
export const buildStampSlots = (progress: IStampProgress): IStampSlot[] => {
  const firstEmpty = Math.min(progress.stamps.length, progress.target);
  const canFillNext = getStampCardState(progress) === "in-progress";

  return Array.from({ length: progress.target }, (_, index) => {
    const earnedAt = progress.stamps[index]?.earned_at ?? null;
    const isLast = index === progress.target - 1;
    const kind: StampSlotKind = earnedAt
      ? "collected"
      : isLast
        ? "reward"
        : canFillNext && index === firstEmpty
          ? "next"
          : "empty";
    return { index, earnedAt, kind };
  });
};

/** The API's window end is the start of the anniversary day, so the last valid day is just before it. */
export const lastValidDay = (windowEnd: string): string =>
  new Date(new Date(windowEnd).getTime() - 1).toISOString();
