"use client";

import { useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";

interface Props {
  open: boolean;
  title: string;
  onConfirm: () => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

const CancelBroadcastModal = ({ open, title, onConfirm, onOpenChange }: Props) => {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleConfirm = async () => {
    setIsCancelling(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isCancelling && onOpenChange(next)}
    >
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        className="gap-0 p-0 sm:max-w-md"
      >
        <DialogHeader className="flex-row items-start gap-4 p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
            <TriangleAlert aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="grid gap-2">
            <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
              Cancel this scheduled notification?
            </DialogTitle>
            <DialogDescription className="leading-relaxed">
              <strong className="font-semibold text-[#1A1A1A]">{title}</strong>{" "}
              will be removed for{" "}
              <strong className="font-semibold text-[#1A1A1A]">
                every recipient
              </strong>{" "}
              who has not received it yet.{" "}
              <strong className="font-semibold text-[#B91C1C]">
                This action cannot be undone.
              </strong>
            </DialogDescription>
          </div>
        </DialogHeader>

        <DialogFooter className="mx-0 mb-0 gap-2 rounded-b-xl px-6 py-4 sm:gap-2">
          <BaseButton
            type="button"
            variant="outline"
            className="h-10 px-5"
            disabled={isCancelling}
            autoFocus
            onClick={() => onOpenChange(false)}
          >
            Keep it
          </BaseButton>
          <BaseButton
            type="button"
            disabled={isCancelling}
            onClick={handleConfirm}
            className="h-10 border-transparent bg-[#DC2626] px-5 text-white hover:bg-[#B91C1C] hover:text-white"
          >
            {isCancelling ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 motion-safe:animate-spin"
                />
                Cancelling…
              </>
            ) : (
              "Yes, cancel"
            )}
          </BaseButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CancelBroadcastModal;
