"use client";

import { IUserRedemption } from "@/src/interfaces/user/coupons";
import { formatDateTime } from "@/src/utils/member/format";

interface MyCouponCardProps {
  redemption: IUserRedemption;
}

// A coupon the member redeemed. While it is active, the code is what the cashier asks for.
const MyCouponCard = ({ redemption }: MyCouponCardProps) => {
  const isUsed = redemption.status === "USED";

  return (
    <div
      className={`rounded-3xl border p-6 flex flex-col gap-4 shadow-xs ${
        isUsed ? "bg-stone-50 border-stone-200" : "bg-white border-amber-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className={`text-base font-extrabold ${isUsed ? "text-slate-500" : "text-slate-900"}`}>
            {redemption.coupon.title}
          </h4>
          {redemption.coupon.description && (
            <p className="text-xs text-slate-500 mt-1">{redemption.coupon.description}</p>
          )}
        </div>
        <span
          className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
            isUsed ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-800"
          }`}
        >
          {isUsed ? "Sudah Dipakai" : "Aktif"}
        </span>
      </div>

      <div
        className={`rounded-2xl border border-dashed px-4 py-3 text-center ${
          isUsed ? "border-stone-300 bg-white" : "border-amber-400 bg-amber-50/70"
        }`}
      >
        <span className="text-[10px] text-slate-400 block font-bold uppercase">Kode Kupon</span>
        <span
          className={`font-mono text-xl font-extrabold tracking-widest ${
            isUsed ? "text-slate-400 line-through" : "text-slate-900"
          }`}
        >
          {redemption.code}
        </span>
      </div>

      <p className="text-[11px] text-slate-500">
        {isUsed && redemption.used_at
          ? `Dipakai di kasir pada ${formatDateTime(redemption.used_at)}`
          : "Tunjukkan kode ini ke kasir untuk memakai kupon."}
        <span className="block text-slate-400 mt-0.5">
          Ditukar {formatDateTime(redemption.created_at)} • {redemption.points_spent.toLocaleString("id-ID")} Pts
        </span>
      </p>
    </div>
  );
};

export default MyCouponCard;
