"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Gift } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatShortDate } from "@/src/utils/common/date";

const COPIED_RESET_MS = 2200;

interface StampVoucherDialogProps {
  open: boolean;
  code: string;
  /** ISO date-time the voucher stops being valid. */
  expiresAt: string | null;
  onOpenChange: (open: boolean) => void;
}

// The free grooming voucher: the code is what the cashier asks for
const StampVoucherDialog = ({ open, code, expiresAt, onOpenChange }: StampVoucherDialogProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the code stays on screen to read out loud
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 rounded-3xl border border-[#E8E2D5] bg-white p-6 text-center sm:max-w-sm">
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[0_8px_20px_-4px_rgba(180,131,31,0.45)]"
          style={{ background: "linear-gradient(135deg, #E8B84B 0%, #B4831F 100%)" }}
        >
          <Gift aria-hidden="true" className="h-7 w-7" />
        </div>
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#9A6B16]">
          Voucher Siap Digunakan
        </span>
        <DialogTitle className="mt-1 text-xl font-extrabold text-[#1C1917]">
          1× Grooming Gratis
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
          Tunjukkan kode voucher ini kepada tim resepsionis Familia Vet &amp; Care saat
          kunjungan berikutnya.{" "}
          {expiresAt
            ? `Tukarkan sebelum ${formatShortDate(expiresAt)}.`
            : "Kode tidak memiliki masa kedaluwarsa."}
        </DialogDescription>

        <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border-[1.5px] border-dashed border-[#E8B84B] bg-[#FFFDF4] p-3.5">
          <div className="text-left">
            <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#9A6B16]">
              Kode Voucher
            </span>
            <span className="text-base font-extrabold tracking-widest text-[#1C1917]">{code}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#B4831F] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#9A6B16]"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                Tersalin
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                Salin
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="mt-4 w-full cursor-pointer rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#F1ECE1]"
        >
          Selesai
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default StampVoucherDialog;
