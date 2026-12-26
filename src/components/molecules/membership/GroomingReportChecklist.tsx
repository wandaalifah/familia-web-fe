import { Check } from "lucide-react";
import type { GroomingConditionName, IChecklistRow } from "@/src/utils/member/grooming-report";
import { REPORT_SERIF } from "./grooming-report-fonts";

const COLUMN_COLORS: Record<GroomingConditionName, { checked: string; unchecked: string }> = {
  ears: { checked: "bg-rose-400 border-rose-400", unchecked: "border-rose-200 bg-rose-50/40" },
  coat: { checked: "bg-violet-400 border-violet-400", unchecked: "border-violet-200 bg-violet-50/40" },
  eyes: { checked: "bg-sky-400 border-sky-400", unchecked: "border-sky-200 bg-sky-50/40" },
  nails: { checked: "bg-emerald-400 border-emerald-400", unchecked: "border-emerald-200 bg-emerald-50/40" },
  teeth: { checked: "bg-amber-400 border-amber-400", unchecked: "border-amber-200 bg-amber-50/40" },
};

const getBoxClass = (row: IChecklistRow, name: GroomingConditionName): string => {
  if (!row.checked) return COLUMN_COLORS[name].unchecked;
  return row.attention
    ? "border-rose-500 bg-rose-500 text-white"
    : `${COLUMN_COLORS[name].checked} text-white`;
};

const getTextClass = (row: IChecklistRow): string => {
  if (!row.checked) return "text-stone-500";
  return `font-semibold ${row.attention ? "text-rose-600" : "text-stone-800"}`;
};

interface GroomingReportChecklistProps {
  name: GroomingConditionName;
  title: string;
  rows: IChecklistRow[];
}

// One inspected body part: every possible finding is listed, the ones found are ticked
const GroomingReportChecklist = ({ name, title, rows }: GroomingReportChecklistProps) => (
  <div className="break-inside-avoid">
    <h3 className={`${REPORT_SERIF} mb-2 text-center text-[13px] font-semibold text-stone-700`}>
      {title}:
    </h3>
    <ul className="space-y-1">
      {rows.map((row) => (
        <li key={row.code} className="flex items-start gap-1.5">
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${getBoxClass(row, name)}`}
          >
            {row.checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
          </span>
          <span className={`min-w-0 flex-1 wrap-break-word text-[11px] leading-tight ${getTextClass(row)}`}>
            <span className="sr-only">{row.checked ? "Dicentang: " : "Tidak dicentang: "}</span>
            {row.label}
            {row.detail && (
              <>
                {": "}
                <span className="border-b border-dotted border-stone-400 font-medium">
                  {row.detail}
                </span>
              </>
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

export default GroomingReportChecklist;
