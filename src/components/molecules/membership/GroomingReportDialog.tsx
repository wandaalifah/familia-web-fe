"use client";

import { Printer, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useGroomingOptionsQuery,
  useGroomingReportQuery,
} from "@/src/services/query/user/grooming-reports";
import { REPORT_FONT_VARIABLES, REPORT_SANS, REPORT_SERIF } from "./grooming-report-fonts";
import GroomingReportBody from "./GroomingReportBody";

interface GroomingReportDialogProps {
  /** The grooming medical record's id (it is also the report's id). */
  medicalRecordId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const Skeleton = () => (
  <div aria-busy="true" aria-label="Memuat rapot grooming" className="space-y-3">
    <div className="h-16 animate-pulse rounded-xl bg-stone-100" />
    <div className="h-36 animate-pulse rounded-xl bg-stone-100" />
    <div className="h-20 animate-pulse rounded-xl bg-stone-100" />
  </div>
);

// The grooming report card of one visit; it is fetched only once the dialog is opened
const GroomingReportDialog = ({
  medicalRecordId,
  open,
  onOpenChange,
}: GroomingReportDialogProps) => {
  const report = useGroomingReportQuery(medicalRecordId, open);
  // Labels are a nicety: the report still shows without them
  const options = useGroomingOptionsQuery(open);
  const data = report.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Opened on top of the pet dialog, where a nested backdrop is off by default */}
      <DialogContent
        showCloseButton={false}
        overlayProps={{ forceRender: true, className: "bg-stone-900/35" }}
        className={`${REPORT_FONT_VARIABLES} ${REPORT_SANS} flex max-h-[90dvh] flex-col gap-3 rounded-none bg-transparent p-0 ring-0 sm:max-w-4xl print:static print:block print:max-h-none print:max-w-none print:translate-none print:animate-none`}
      >
        <article
          data-print-root
          className="relative min-h-0 overflow-y-auto rounded-2xl border border-stone-200 bg-white px-6 py-5 shadow-2xl sm:px-9 sm:py-6 print:overflow-visible print:rounded-none print:border-stone-300 print:shadow-none"
        >
          <DialogClose
            aria-label="Tutup"
            className="absolute top-4 right-4 cursor-pointer rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 print:hidden"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </DialogClose>

          <header className="mb-4 text-center">
            <DialogTitle
              className={`${REPORT_SERIF} text-base leading-normal font-normal tracking-[0.16em] text-stone-800 sm:text-lg`}
            >
              RAPOT GROOMING
            </DialogTitle>
            <DialogDescription
              className={`${REPORT_SERIF} mt-0.5 text-[10px] tracking-[0.24em] text-amber-700 uppercase`}
            >
              Familia Vet &amp; Care
            </DialogDescription>
          </header>

          {report.isLoading && <Skeleton />}

          {report.isError && (
            <div role="alert" className="rounded-xl bg-rose-50 p-4 text-center text-xs text-rose-700">
              <p>Rapot grooming belum bisa dimuat.</p>
              <button
                type="button"
                onClick={() => report.refetch()}
                className="mt-2 cursor-pointer rounded-lg bg-white px-3 py-1.5 font-bold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                Coba lagi
              </button>
            </div>
          )}

          {data && <GroomingReportBody report={data} options={options.data} />}
        </article>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {data && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/95 px-4 py-2 text-xs font-semibold text-stone-700 shadow-sm transition-colors hover:bg-white"
            >
              <Printer aria-hidden="true" className="h-3.5 w-3.5" />
              Cetak
            </button>
          )}
          <DialogClose className="cursor-pointer rounded-xl bg-stone-100 px-5 py-2 text-xs font-semibold text-stone-800 shadow-sm transition-colors hover:bg-stone-200">
            Tutup
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GroomingReportDialog;
