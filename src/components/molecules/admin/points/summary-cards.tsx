"use client";

import { Coins, SlidersHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { IPointSummary } from "@/src/interfaces/admin/points/list";

interface Props {
  summary: IPointSummary | null;
}

interface CardDef {
  label: string;
  value: number;
  icon: typeof TrendingUp;
  iconClassName: string;
}

// Totals come from the API `summary` field, so they cover the whole filtered
// ledger rather than just the currently loaded page.
const PointsSummaryCards = ({ summary }: Props) => {
  const cards: CardDef[] = [
    {
      label: "Points Earned",
      value: summary?.earned ?? 0,
      icon: TrendingUp,
      iconClassName: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Points Redeemed",
      value: Math.abs(summary?.redeemed ?? 0),
      icon: TrendingDown,
      iconClassName: "bg-rose-50 text-rose-700",
    },
    {
      label: "Net Change",
      value: summary?.net_change ?? 0,
      icon: Coins,
      iconClassName: "bg-[#d6c3a5]/30 text-[#5C4A2A]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-1 lg:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
        >
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
              card.iconClassName,
            )}
          >
            <card.icon aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#6B7280]">{card.label}</p>
            <p className="text-lg font-semibold tabular-nums text-[#1A1A1A]">
              {card.value.toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PointsSummaryCards;
