import { PawPrint, Sparkles } from "lucide-react";
import type { IGroomingOptions, IGroomingReport } from "@/src/interfaces/user/grooming-reports";
import { formatShortDate } from "@/src/utils/common/date";
import {
  buildConditionRows,
  formatTreatments,
  GROOMING_CONDITION_SECTIONS,
} from "@/src/utils/member/grooming-report";
import { REPORT_SANS, REPORT_SERIF } from "./grooming-report-fonts";
import GroomingReportChecklist from "./GroomingReportChecklist";
import { GradeRow, MoodRow } from "./GroomingReportScores";

const DottedField = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline gap-2 text-[13px] text-stone-700">
    <span className={`${REPORT_SERIF} shrink-0 font-medium`}>{label}:</span>
    <span className="min-w-0 flex-1 wrap-break-word border-b border-dotted border-stone-400 pb-0.5 font-medium text-stone-900">
      {value}
    </span>
  </div>
);

const FooterValue = ({ children }: { children: string | number }) => (
  <span
    className={`${REPORT_SANS} inline-block min-w-8 border-b border-dotted border-stone-400 px-1.5 font-semibold text-stone-900`}
  >
    {children}
  </span>
);

const PawDecoration = ({ side }: { side: "left" | "right" }) => {
  const isLeft = side === "left";
  return (
    <div aria-hidden="true" className="hidden shrink-0 flex-col items-center sm:flex">
      <Sparkles
        className={`mb-0.5 h-3 w-3 ${isLeft ? "self-start text-rose-300" : "self-end text-amber-300"}`}
      />
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${isLeft ? "bg-amber-50/80" : "bg-rose-50/80"}`}
      >
        <PawPrint
          className={`h-6 w-6 ${isLeft ? "-rotate-12 text-amber-700/60" : "rotate-12 text-rose-400/75"}`}
        />
      </div>
    </div>
  );
};

const ReportFooter = ({ report }: { report: IGroomingReport }) => {
  const { recommended_interval_weeks: weeks, next_appointment: next } = report;
  if (weeks === null && !next) return null;

  return (
    <footer
      className={`${REPORT_SERIF} mt-5 flex flex-col items-center justify-center gap-1 border-t border-stone-100 pt-3.5 text-center text-xs text-stone-700 sm:flex-row sm:gap-5 sm:text-[13px]`}
    >
      {weeks !== null && (
        <p>
          Disarankan grooming setiap <FooterValue>{weeks}</FooterValue> minggu
        </p>
      )}
      {weeks !== null && next && (
        <span aria-hidden="true" className="hidden text-stone-300 sm:inline">
          •
        </span>
      )}
      {next && (
        <p>
          Jadwal berikutnya: <FooterValue>{formatShortDate(next)}</FooterValue>
        </p>
      )}
    </footer>
  );
};

interface GroomingReportBodyProps {
  report: IGroomingReport;
  options?: IGroomingOptions | null;
}

const GroomingReportBody = ({ report, options }: GroomingReportBodyProps) => (
  <div className="text-left">
    <section
      aria-label="Ringkasan"
      className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
    >
      <div className="space-y-1.5 sm:col-span-7 sm:pr-4">
        <DottedField label="Nama Hewan" value={report.pet_name} />
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-4">
          <DottedField label="Groomer" value={report.groomer_name} />
          <DottedField label="Tanggal" value={formatShortDate(report.date)} />
        </div>
      </div>
      <div className="space-y-2 sm:col-span-5">
        <GradeRow score={report.grade} />
        <MoodRow score={report.mood} />
      </div>
    </section>

    <section
      aria-label="Kondisi"
      className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5"
    >
      {GROOMING_CONDITION_SECTIONS.map(({ name, title }) => (
        <GroomingReportChecklist
          key={name}
          name={name}
          title={title}
          rows={buildConditionRows(report, name, options)}
        />
      ))}
    </section>

    <section aria-label="Layanan" className="mt-5 flex items-center gap-4">
      <PawDecoration side="left" />
      <div className="min-w-0 flex-1 space-y-1.5 text-center">
        <h3 className={`${REPORT_SERIF} text-[13px] font-semibold text-stone-700`}>
          Layanan grooming hari ini:
        </h3>
        <p className="wrap-break-word text-[13px] leading-6 text-stone-800 underline decoration-stone-400 decoration-dotted underline-offset-[6px]">
          {formatTreatments(report, options) || "-"}
        </p>
        {report.notes && (
          <p className="whitespace-pre-line wrap-break-word text-[11px] leading-5 text-stone-600">
            <span className={`${REPORT_SERIF} font-semibold text-stone-700`}>Catatan: </span>
            <span className="underline decoration-stone-300 decoration-dotted underline-offset-[5px]">
              {report.notes}
            </span>
          </p>
        )}
      </div>
      <PawDecoration side="right" />
    </section>

    <ReportFooter report={report} />
  </div>
);

export default GroomingReportBody;
