"use client";

import { Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { IUserCoupon } from "@/src/interfaces/user/coupons";

interface RedeemCouponModalProps {
  coupon: IUserCoupon | null;
  currentPoints: number;
  /** True while the redemption request is running. */
  isPending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}

const RedeemCouponModal = ({
  coupon,
  currentPoints,
  isPending,
  onConfirm,
  onOpenChange,
}: RedeemCouponModalProps) => {
  return (
    // A running redemption must not be dismissed: the result would not be seen
    <Dialog open={!!coupon} onOpenChange={(open) => !isPending && onOpenChange(open)}>
      <DialogContent className="sm:max-w-md">
        {coupon && (
          <>
            <DialogHeader>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#B88E39] flex items-center justify-center mx-auto mb-2">
                <Ticket className="w-6 h-6" />
              </div>
              <DialogTitle className="text-center">
                Konfirmasi Penukaran Kupon
              </DialogTitle>
              <DialogDescription className="text-center">
                Anda akan menukarkan poin reward untuk kupon berikut. Pastikan
                pilihan Anda sudah tepat.
              </DialogDescription>
            </DialogHeader>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Kupon:</span>
                <span className="font-bold text-slate-900 text-right">
                  {coupon.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">
                  Biaya Penukaran:
                </span>
                <span className="font-bold text-[#B88E39]">
                  {coupon.points_cost.toLocaleString("id-ID")} Pts
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2">
                <span className="text-slate-400 font-medium">
                  Sisa Poin Setelah Klaim:
                </span>
                <span className="font-bold text-slate-900">
                  {(currentPoints - coupon.points_cost).toLocaleString("id-ID")} Pts
                </span>
              </div>
              <p className="text-[11px] text-slate-500 pt-1">
                Setelah ditukar, kode kupon muncul di tab Kupon Saya. Tunjukkan kode itu ke kasir untuk memakainya.
              </p>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <BaseButton
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={isPending}
                onClick={() => onOpenChange(false)}
              >
                Batal
              </BaseButton>
              <BaseButton
                type="button"
                className="rounded-full"
                disabled={isPending}
                onClick={onConfirm}
              >
                {isPending ? "Memproses…" : "Ya, Tukarkan Sekarang"}
              </BaseButton>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RedeemCouponModal;
