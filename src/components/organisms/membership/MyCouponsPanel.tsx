"use client";

import { useState } from "react";
import { RedemptionStatus } from "@/src/interfaces/user/coupons";
import { useUserRedemptionsQuery } from "@/src/services/query/user/coupons";
import MyCouponCard from "@/src/components/molecules/membership/MyCouponCard";
import PagerControls from "@/src/components/molecules/membership/PagerControls";

type StatusFilter = "all" | RedemptionStatus;

const MY_COUPONS_PAGE_SIZE = 6;

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "ACTIVE", label: "Aktif" },
  { value: "USED", label: "Sudah Dipakai" },
];

// "Kupon saya": what the member redeemed, with the code to show at the cashier
const MyCouponsPanel = () => {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useUserRedemptionsQuery({
    page,
    limit: MY_COUPONS_PAGE_SIZE,
    ...(filter === "all" ? {} : { status: filter }),
  });
  const items = data?.items ?? [];

  const changeFilter = (next: StatusFilter) => {
    setFilter(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Tunjukkan kode kupon yang masih aktif ke kasir. Kasir akan menandainya sebagai sudah dipakai.
        </p>
        <div className="flex items-center gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => changeFilter(item.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === item.value ? "bg-slate-900 text-white" : "bg-stone-100 text-slate-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-xs text-slate-500">Memuat kupon Anda…</p>}
      {isError && (
        <p role="alert" className="text-xs text-red-700">
          Gagal memuat kupon Anda. Silakan coba lagi.
        </p>
      )}
      {!isLoading && !isError && items.length === 0 && (
        <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-slate-500">
          Belum ada kupon pada kategori ini. Tukarkan poin Anda di tab Kupon Tersedia.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((redemption) => (
          <MyCouponCard key={redemption.id} redemption={redemption} />
        ))}
      </div>

      <PagerControls
        page={page}
        totalPages={data?.pagination?.total_page ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
};

export default MyCouponsPanel;
