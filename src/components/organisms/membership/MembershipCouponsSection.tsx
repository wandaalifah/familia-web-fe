"use client";

import { useRef, useState } from "react";
import { IUserCoupon } from "@/src/interfaces/user/coupons";
import { usePointsSummaryQuery } from "@/src/services/query/user/points";
import { useUserCouponsQuery } from "@/src/services/query/user/coupons";
import { useRedeemCouponMutation } from "@/src/services/mutation/user/coupons";
import MyCouponsPanel from "./MyCouponsPanel";
import CouponCard from "@/src/components/molecules/membership/CouponCard";
import RedeemCouponModal from "@/src/components/molecules/membership/RedeemCouponModal";
import PagerControls from "@/src/components/molecules/membership/PagerControls";
import StampCard from "@/src/components/molecules/membership/StampCard";
import { useMyStampsQuery } from "@/src/services/query/user/grooming-stamps";

const COUPONS_PAGE_SIZE = 12;

type CouponsTab = "available" | "mine";

const TABS: { value: CouponsTab; label: string }[] = [
  { value: "available", label: "Kupon Tersedia" },
  { value: "mine", label: "Kupon Saya" },
];

const MembershipCouponsSection = () => {
  const [tab, setTab] = useState<CouponsTab>("available");
  const [page, setPage] = useState(1);
  const [selectedCoupon, setSelectedCoupon] = useState<IUserCoupon | null>(null);

  // A failure here must not hide the coupons, so it only shows its own message
  const stamps = useMyStampsQuery();
  const { data: points } = usePointsSummaryQuery();
  const { data, isLoading, isError } = useUserCouponsQuery({
    page,
    limit: COUPONS_PAGE_SIZE,
  });
  const redeem = useRedeemCouponMutation();
  // One key per coupon, kept until its redemption succeeds: a retry after an unclear failure
  // (timeout, lost connection) sends the same key, so the server never makes a second voucher
  const redeemKeys = useRef(new Map<string, string>());

  const balance = points?.points ?? 0;
  const coupons = data?.items ?? [];

  const handleConfirmRedeem = () => {
    if (!selectedCoupon) return;
    // Success and failure toasts come from the mutation; either way the dialog closes.
    // On success the new coupon, with its code for the cashier, is shown under "Kupon Saya".
    const couponId = selectedCoupon.id;
    const idempotencyKey = redeemKeys.current.get(couponId) ?? crypto.randomUUID();
    redeemKeys.current.set(couponId, idempotencyKey);

    redeem.mutate(
      { couponId, idempotencyKey },
      {
        onSuccess: () => {
          redeemKeys.current.delete(couponId);
          setTab("mine");
        },
        onSettled: () => setSelectedCoupon(null),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-50 to-amber-100/60 rounded-3xl p-6 border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Kupon & Rewards Poin Pelanggan</h3>
          <p className="text-xs text-slate-600">
            Tukarkan poin reward dari setiap kunjungan & grooming dengan promo menarik.
          </p>
        </div>
        <div className="bg-white px-5 py-2.5 rounded-2xl border border-amber-300 shadow-xs text-center">
          <span className="text-[10px] text-slate-400 block font-bold uppercase">
            Saldo Poin Aktif
          </span>
          <span className="text-xl font-extrabold text-[#B88E39]">
            {balance.toLocaleString("id-ID")} Pts
          </span>
        </div>
      </div>

      {stamps.isLoading && <p className="text-xs text-slate-500">Memuat kartu stamp…</p>}
      {stamps.isError && (
        <p role="alert" className="text-xs text-red-700">
          Gagal memuat kartu stamp. Silakan coba lagi.
        </p>
      )}
      {stamps.data?.window && <StampCard progress={stamps.data} />}

      <div role="tablist" aria-label="Kupon" className="flex items-center gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              tab === item.value
                ? "bg-slate-900 text-white shadow-md"
                : "bg-white text-slate-600 border border-stone-200 hover:bg-stone-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "mine" && <MyCouponsPanel />}

      {tab === "available" && (
        <>
          {isLoading && <p className="text-xs text-slate-500">Memuat kupon…</p>}
          {isError && (
            <p role="alert" className="text-xs text-red-700">
              Gagal memuat kupon. Silakan coba lagi.
            </p>
          )}
          {!isLoading && !isError && coupons.length === 0 && (
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-slate-500">
              Belum ada kupon yang tersedia untuk ditukar.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} onRedeem={setSelectedCoupon} />
            ))}
          </div>

          <PagerControls
            page={page}
            totalPages={data?.pagination?.total_page ?? 1}
            onPageChange={setPage}
          />
        </>
      )}

      <RedeemCouponModal
        coupon={selectedCoupon}
        currentPoints={balance}
        isPending={redeem.isPending}
        onConfirm={handleConfirmRedeem}
        onOpenChange={(open) => {
          if (!open) setSelectedCoupon(null);
        }}
      />
    </div>
  );
};

export default MembershipCouponsSection;
