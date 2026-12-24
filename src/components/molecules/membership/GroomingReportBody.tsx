import { AlertTriangle, CalendarClock, Scissors, Star } from "lucide-react";
import type { IGroomingOptions, IGroomingReport } from "@/src/interfaces/user/grooming-reports";
import { formatShortDate } from "@/src/utils/common/date";
import {
  buildChecklistItems,
  buildScoreSlots,
  formatInterval,
  getConditionItems,
  GROOMING_CONDITION_SECTIONS,
  type IChecklistItem,
} from "@/src/utils/member/grooming-report";

const ScoreCard = ({ label, score }: { label: string; score: number }) => (
  <div className="rounded-xl border border-[#E8E2D5] bg-[#FFFDF4] p-3 text-center">
    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#9A6B16]">
      {label}
    </span>
    <div
      role="img"
      aria-label={`${label} ${score} dari 5`}
      className="my-1.5 flex items-center justify-center gap-0.5"
    >
      {buildScoreSlots(score).map((filled, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`h-4 w-4 ${filled ? "fill-[#E8B84B] text-[#E8B84B]" : "text-[#E6DFCE]"}`}
        />
      ))}
    </div>
    <span className="text-sm font-extrabold text-[#1C1917]">{score}/5</span>
  </div>
);

const ChecklistRow = ({ title, items }: { title: string; items: IChecklistItem[] }) => (
  <div className="flex items-start justify-between gap-3 border-b border-[#F1ECE1] py-2 last:border-b-0">
    <span className="shrink-0 text-xs font-bold text-slate-500">{title}</span>
    <div className="flex flex-wrap justify-end gap-1.5">
      {items.length === 0 ? (
        <span className="text-xs text-slate-400">-</span>
      ) : (
        items.map((item) => (
          <span
            key={item.code}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              item.attention
                ? "bg-rose-50 text-rose-700"
                : "bg-[#FAF8F3] text-slate-700 border border-[#E8E2D5]"
            }`}
          >
            {item.attention && <AlertTriangle aria-hidden="true" className="h-3 w-3" />}
            {item.label}
          </span>
        ))
      )}
    </div>
  </div>
);

interface GroomingReportBodyProps {
  report: IGroomingReport;
  options?: IGroomingOptions | null;
}

const GroomingReportBody = ({ report, options }: GroomingReportBodyProps) => {
  const treatments = buildChecklistItems(
    "treatments",
    report.treatments,
    report.treatment_other,
    options,
  );
  const interval = formatInterval(report.recommended_interval_weeks);

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-2 gap-3">
        <ScoreCard label="Nilai Grooming" score={report.grade} />
        <ScoreCard label="Mood Hewan" score={report.mood} />
      </div>

      <section aria-label="Kondisi" className="rounded-xl border border-[#E8E2D5] bg-white px-3.5">
        {GROOMING_CONDITION_SECTIONS.map(({ name, title }) => (
          <ChecklistRow key={name} title={title} items={getConditionItems(report, name, options)} />
        ))}
      </section>

      <section aria-label="Tindakan" className="rounded-xl border border-[#E8E2D5] bg-white px-3.5">
        <ChecklistRow title="Tindakan" items={treatments} />
      </section>

      {(interval || report.next_appointment) && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-[#FFFDF4] p-3 text-xs text-slate-600">
          {interval && (
            <p className="inline-flex items-center gap-1.5">
              <Scissors aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              Grooming dianjurkan{" "}
              <strong className="text-[#1C1917]">{interval.toLowerCase()}</strong>
            </p>
          )}
          {report.next_appointment && (
            <p className="inline-flex items-center gap-1.5">
              <CalendarClock aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              Jadwal berikutnya{" "}
              <strong className="text-[#1C1917]">{formatShortDate(report.next_appointment)}</strong>
            </p>
          )}
        </div>
      )}

      {report.notes && (
        <div className="rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] p-3">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Catatan
          </span>
          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
            {report.notes}
          </p>
        </div>
      )}
    </div>
  );
};

export default GroomingReportBody;
