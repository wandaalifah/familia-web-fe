"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { IRedemption } from "@/src/interfaces/admin/coupons/list";

interface MarkUsedModalProps {
  redemption: IRedemption | null;
  isPending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex justify-between gap-4">
    <span className="text-[#6B7280]">{label}</span>
    <span className="text-right font-medium text-[#1A1A1A]">{children}</span>
  </div>
);

const MarkUsedModal = ({
  redemption,
  isPending,
  onConfirm,
  onOpenChange,
}: MarkUsedModalProps) => (
  // A running request must not be dismissed: the cashier needs to see the result
  <Dialog open={!!redemption} onOpenChange={(open) => !isPending && onOpenChange(open)}>
    <DialogContent className="gap-0 p-0 sm:max-w-md">
      {redemption && (
        <>
          <DialogHeader className="flex-row items-start gap-3 p-6 pb-4 pr-12">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="grid gap-1">
              <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
                Mark coupon as used?
              </DialogTitle>
              <DialogDescription>
                Do this once the coupon has been applied at the cashier.{" "}
                <strong className="font-semibold text-[#B91C1C]">It cannot be undone.</strong>
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="mx-6 grid gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-sm">
            <Row label="Code">
              <span className="font-mono tracking-wider">{redemption.code}</span>
            </Row>
            <Row label="Coupon">{redemption.coupon.title}</Row>
            <Row label="Customer">
              {redemption.users.first_name} {redemption.users.last_name}
            </Row>
          </div>

          <DialogFooter className="mx-0 mb-0 mt-4 gap-2 rounded-b-xl px-6 py-4 sm:gap-2">
            <BaseButton
              type="button"
              variant="outline"
              className="h-10 px-5"
              disabled={isPending}
              autoFocus
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </BaseButton>
            <BaseButton
              type="button"
              className="h-10 min-w-36 px-5"
              disabled={isPending}
              onClick={onConfirm}
            >
              {isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
                  Saving…
                </>
              ) : (
                "Yes, mark as used"
              )}
            </BaseButton>
          </DialogFooter>
        </>
      )}
    </DialogContent>
  </Dialog>
);

export default MarkUsedModal;
