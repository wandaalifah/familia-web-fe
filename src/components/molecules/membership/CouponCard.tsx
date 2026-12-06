"use client";

import { Ticket } from "lucide-react";
import { IUserCoupon } from "@/src/interfaces/user/coupons";

interface CouponCardProps {
  coupon: IUserCoupon;
  onRedeem: (coupon: IUserCoupon) => void;
}

const CouponCard = ({ coupon, onRedeem }: CouponCardProps) => {
  return (
    <div className="bg-white rounded-3xl border border-stone-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all relative overflow-hidden">
      <div>
        <div className="mb-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-[#B88E39] flex items-center justify-center">
            <Ticket aria-hidden="true" className="w-5 h-5" />
          </div>
        </div>

        <h4 className="text-base font-extrabold text-slate-900 mb-1">{coupon.title}</h4>
        {coupon.description && (
          <p className="text-xs text-slate-500 mb-4">{coupon.description}</p>
        )}
      </div>

      <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-slate-400 block font-medium">Biaya Penukaran</span>
          <span className="text-sm font-extrabold text-[#B88E39]">
            {coupon.points_cost.toLocaleString("id-ID")} Pts
          </span>
        </div>

        <button
          type="button"
          onClick={() => onRedeem(coupon)}
          disabled={!coupon.can_redeem}
          className={`py-2 px-4 rounded-full text-xs font-bold transition-all ${
            coupon.can_redeem
              ? "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
              : "bg-stone-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          {coupon.can_redeem
            ? "Tukarkan Kupon"
            : `Kurang ${coupon.points_short.toLocaleString("id-ID")} Pts`}
        </button>
      </div>
    </div>
  );
};

export default CouponCard;
