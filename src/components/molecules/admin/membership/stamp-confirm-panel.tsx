"use client";

import { useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import { BaseButton } from "@/src/components/atoms/button";

const NOTE_MAX_LENGTH = 500;

export type StampAction =
  | { type: "void"; stampId: string; stampDate: string }
  | { type: "use"; code: string | null };

interface StampConfirmPanelProps {
  action: StampAction;
  /** Receives the reason for a void; undefined when marking the voucher as used. */
  onConfirm: (note?: string) => Promise<void>;
  onCancel: () => void;
}

// Both actions cannot be undone, so each one asks first. A void also needs a reason.
const StampConfirmPanel = ({ action, onConfirm, onCancel }: StampConfirmPanelProps) => {
  const [note, setNote] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const isVoid = action.type === "void";
  const canConfirm = !isVoid || note.trim().length > 0;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setIsBusy(true);
    try {
      await onConfirm(isVoid ? note.trim() : undefined);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div role="alertdialog" aria-labelledby="stamp-confirm-title" className="grid gap-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
          <TriangleAlert aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="grid gap-1">
          <h3 id="stamp-confirm-title" className="text-base font-semibold text-[#1A1A1A]">
            {isVoid ? "Void this stamp?" : "Mark the voucher as used?"}
          </h3>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            {isVoid
              ? `The stamp from ${action.stampDate} will no longer count. A free grooming that was already issued is not taken back.`
              : `Voucher ${action.code ?? ""} will be marked as used. This cannot be undone and the reward is only given once.`}
          </p>
        </div>
      </div>

      {isVoid && (
        <div className="grid gap-1.5">
          <label htmlFor="void-note" className="text-sm font-medium text-[#374151]">
            Reason
            <span aria-hidden="true" className="ml-0.5 text-[#DC2626]">*</span>
          </label>
          <textarea
            id="void-note"
            rows={2}
            value={note}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(event) => setNote(event.target.value)}
            className="w-full resize-none rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#d6c3a5]/50"
          />
        </div>
      )}

      <div className="flex justify-end gap-2">
        <BaseButton
          type="button"
          variant="outline"
          className="h-10 px-5"
          disabled={isBusy}
          autoFocus
          onClick={onCancel}
        >
          Cancel
        </BaseButton>
        <BaseButton
          type="button"
          disabled={isBusy || !canConfirm}
          onClick={handleConfirm}
          className="h-10 border-transparent bg-[#DC2626] px-5 text-white hover:bg-[#B91C1C] hover:text-white"
        >
          {isBusy ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
              Saving…
            </>
          ) : isVoid ? (
            "Yes, void"
          ) : (
            "Yes, mark as used"
          )}
        </BaseButton>
      </div>
    </div>
  );
};

export default StampConfirmPanel;
