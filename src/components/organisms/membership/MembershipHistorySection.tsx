"use client";

import { useState } from "react";
import { PointTransactionType } from "@/src/interfaces/user/points";
import { usePointsHistoryQuery } from "@/src/services/query/user/points";
import PagerControls from "@/src/components/molecules/membership/PagerControls";
import {
  formatDateTime,
  formatPointsAmount,
  POINT_TYPE_LABELS,
} from "@/src/utils/member/format";

type HistoryFilter = "all" | "earned" | "spent";

const HISTORY_PAGE_SIZE = 10;

// "Poin Masuk" / "Poin Terpakai" map onto the ledger type; manual adjustments only show under "Semua"
const FILTERS: {
  value: HistoryFilter;
  label: string;
  activeClass: string;
  type?: PointTransactionType;
}[] = [
  { value: "all", label: "Semua", activeClass: "bg-slate-900 text-white" },
  { value: "earned", label: "Poin Masuk", activeClass: "bg-emerald-700 text-white", type: "EARNED" },
  { value: "spent", label: "Poin Terpakai", activeClass: "bg-amber-700 text-white", type: "REDEEMED" },
];

const TYPE_BADGE: Record<PointTransactionType, string> = {
  EARNED: "bg-emerald-100 text-emerald-800",
  REDEEMED: "bg-amber-100 text-amber-900",
  ADJUSTMENT: "bg-slate-200 text-slate-700",
};

const AMOUNT_COLOR = (amount: number) =>
  amount >= 0 ? "text-emerald-600" : "text-amber-700";

const MembershipHistorySection = () => {
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [page, setPage] = useState(1);

  const activeType = FILTERS.find((filter) => filter.value === historyFilter)?.type;
  const { data, isLoading, isError } = usePointsHistoryQuery({
    page,
    limit: HISTORY_PAGE_SIZE,
    ...(activeType ? { type: activeType } : {}),
  });
  const items = data?.items ?? [];

  const changeFilter = (next: HistoryFilter) => {
    setHistoryFilter(next);
    setPage(1);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Riwayat Perubahan Poin</h3>
          <p className="text-xs text-slate-500">
            Catatan transaksi poin reward yang diperoleh dan ditukarkan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={historyFilter === filter.value}
              onClick={() => changeFilter(filter.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                historyFilter === filter.value ? filter.activeClass : "bg-stone-100 text-slate-600"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-xs text-slate-500">Memuat riwayat poin…</p>}
      {isError && (
        <p role="alert" className="text-xs text-red-700">
          Gagal memuat riwayat poin. Silakan coba lagi.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${TYPE_BADGE[item.type]}`}
                >
                  {POINT_TYPE_LABELS[item.type]}
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm">
                  {item.description ?? POINT_TYPE_LABELS[item.type]}
                </h4>
              </div>
              <p className="text-slate-500 text-[11px]">{formatDateTime(item.created_at)}</p>
            </div>

            <span className={`self-end sm:self-auto text-sm font-extrabold ${AMOUNT_COLOR(item.amount)}`}>
              {formatPointsAmount(item.amount)}
            </span>
          </div>
        ))}

        {!isLoading && !isError && items.length === 0 && (
          <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-slate-500">
            Belum ada transaksi poin pada kategori ini.
          </div>
        )}
      </div>

      <PagerControls
        page={page}
        totalPages={data?.pagination?.total_page ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
};

export default MembershipHistorySection;
