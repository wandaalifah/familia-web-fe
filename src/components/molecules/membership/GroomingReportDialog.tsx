"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  useGroomingOptionsQuery,
  useGroomingReportQuery,
} from "@/src/services/query/user/grooming-reports";
import { formatShortDate } from "@/src/utils/common/date";
import GroomingReportBody from "./GroomingReportBody";

interface GroomingReportDialogProps {
  /** The grooming medical record's id (it is also the report's id). */
  medicalRecordId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const Skeleton = () => (
  <div aria-busy="true" aria-label="Memuat rapot grooming" className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <div className="h-24 animate-pulse rounded-xl bg-[#F1ECE1]" />
      <div className="h-24 animate-pulse rounded-xl bg-[#F1ECE1]" />
    </div>
    <div className="h-40 animate-pulse rounded-xl bg-[#F1ECE1]" />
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
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-3xl border border-[#E8E2D5] bg-white p-5 sm:max-w-md sm:p-6">
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#9A6B16]">
          Rapot Grooming
        </span>
        <DialogTitle className="mt-1 text-xl font-extrabold text-[#1C1917]">
          {data ? data.pet_name : "Rapot Grooming"}
        </DialogTitle>
        <DialogDescription className="mt-1 mb-4 text-xs text-slate-500">
          {data
            ? `${formatShortDate(data.date)} • Groomer: ${data.groomer_name}`
            : "Hasil grooming pada kunjungan ini."}
        </DialogDescription>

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

        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="mt-5 w-full cursor-pointer rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#F1ECE1]"
        >
          Tutup
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default GroomingReportDialog;
