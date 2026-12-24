import { Check, Gift, Sparkles } from "lucide-react";
import { formatShortDate } from "@/src/utils/common/date";
import type { IStampSlot, StampSlotKind } from "@/src/utils/member/stamps";
import { PawIcon } from "./StampCardArtwork";

const TILE_STYLES: Record<StampSlotKind, string> = {
  collected: "border border-[#E8B84B] shadow-[0_6px_16px_-8px_rgba(180,131,31,0.35)]",
  reward: "bg-[#FFFDF7] border-[1.5px] border-dashed border-[#E8B84B]/80",
  next: "bg-[#FFFDF9] border-[1.5px] border-dashed border-[#E8B84B]/65",
  empty: "bg-[#FAF8F5] border-[1.5px] border-dashed border-[#DDD6C8]",
};

const NOTCH_COLORS: Record<StampSlotKind, string> = {
  collected: "border-[#E8B84B]",
  reward: "border-[#E8B84B]/60",
  next: "border-[#E8B84B]/60",
  empty: "border-[#DDD6C8]",
};

const NUMBER_COLORS: Record<StampSlotKind, string> = {
  collected: "text-[#9A6B16]/75",
  reward: "text-[#B4831F]/65",
  next: "text-[#B4831F]/65",
  empty: "text-[#A8A196]",
};

interface StampSlotTileProps {
  slot: IStampSlot;
}

// One mini coupon of the card: a seal when earned, an outline while still to come
const StampSlotTile = ({ slot }: StampSlotTileProps) => {
  const { kind, index, earnedAt } = slot;
  const label = earnedAt ? formatShortDate(earnedAt) : `Stamp ${index + 1}`;

  return (
    <li
      aria-label={earnedAt ? `Stamp ${index + 1}, ${label}` : `Stamp ${index + 1}, belum terkumpul`}
      className={`relative flex min-h-[126px] flex-col items-center justify-between rounded-2xl p-2.5 ${TILE_STYLES[kind]}`}
      style={
        kind === "collected"
          ? { background: "linear-gradient(155deg, #FFFDF4 0%, #FEF3C7 100%)" }
          : undefined
      }
    >
      {/* Coupon notches on both sides */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[5px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-r bg-white ${NOTCH_COLORS[kind]}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[5px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-l bg-white ${NOTCH_COLORS[kind]}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-1.5 rounded-[11px] border border-dashed ${
          kind === "collected"
            ? "border-[#E8B84B]/40"
            : kind === "reward"
              ? "border-[#E8B84B]/25"
              : "border-transparent"
        }`}
      />

      <div aria-hidden="true" className="relative z-10 flex w-full items-center justify-between px-0.5">
        <span className={`text-[10px] font-bold tabular-nums tracking-wider ${NUMBER_COLORS[kind]}`}>
          {String(index + 1).padStart(2, "0")}
        </span>
        {kind === "collected" && (
          <span className="flex size-[18px] items-center justify-center rounded-full bg-[#B4831F] text-white">
            <Check className="h-2.5 w-2.5 stroke-[3]" />
          </span>
        )}
        {kind === "reward" && (
          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#E8B84B]/40 bg-[#FEF3C7] px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wider text-[#9A6B16]">
            <Sparkles className="h-2 w-2" />
            Gratis
          </span>
        )}
        {kind === "next" && <span className="h-1.5 w-1.5 rounded-full bg-[#D99E26] motion-safe:animate-pulse" />}
      </div>

      <div aria-hidden="true" className="relative z-10 my-1 flex items-center justify-center">
        {kind === "collected" ? (
          <div className="flex h-12 w-12 -rotate-6 items-center justify-center rounded-full border-2 border-[#9A6B16]/40 bg-[#FFFDF4]/80 text-[#9A6B16] shadow-[inset_0_0_0_2px_rgba(232,184,75,0.22)]">
            <PawIcon className="h-7 w-7" />
          </div>
        ) : kind === "reward" ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#E8B84B]/65 bg-[#FEF3C7]/45 text-[#B4831F]">
            <Gift className="h-5 w-5" />
          </div>
        ) : (
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-full border border-dashed ${
              kind === "next"
                ? "border-[#E8B84B]/55 bg-[#FFF9E6]/60 text-[#B4831F]/65"
                : "border-[#DDD6C8] text-[#C0B9AC]"
            }`}
          >
            <PawIcon className="h-6 w-6" />
          </div>
        )}
      </div>

      <div aria-hidden="true" className="relative z-10 text-center leading-tight">
        {kind === "next" ? (
          <span className="inline-block rounded-full border border-[#F3E1A8] bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#9A6B16]">
            Berikutnya
          </span>
        ) : (
          <span
            className={`block text-[11px] font-bold ${
              kind === "collected"
                ? "tracking-tight text-[#1C1917]"
                : kind === "reward"
                  ? "text-[#9A6B16]"
                  : "font-semibold text-[#6F6A60]"
            }`}
          >
            {label}
          </span>
        )}
      </div>
    </li>
  );
};

export default StampSlotTile;
