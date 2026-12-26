import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import { scoreToGrade, type GroomingGrade } from "@/src/utils/member/grooming-report";
import { REPORT_SERIF } from "./grooming-report-fonts";

const GRADES: { label: GroomingGrade; active: string }[] = [
  { label: "A+", active: "text-emerald-600 ring-emerald-400 bg-emerald-50" },
  { label: "B+", active: "text-amber-600 ring-amber-400 bg-amber-50" },
  { label: "C+", active: "text-orange-500 ring-orange-400 bg-orange-50" },
  { label: "D+", active: "text-rose-600 ring-rose-400 bg-rose-50" },
];

// Left to right: happy to grumpy
const MOODS: { value: number; label: string; Icon: LucideIcon; active: string }[] = [
  { value: 5, label: "Sangat senang", Icon: Laugh, active: "text-emerald-500 bg-emerald-50 ring-emerald-300" },
  { value: 4, label: "Senang", Icon: Smile, active: "text-lime-500 bg-lime-50 ring-lime-300" },
  { value: 3, label: "Biasa saja", Icon: Meh, active: "text-amber-500 bg-amber-50 ring-amber-300" },
  { value: 2, label: "Kurang nyaman", Icon: Frown, active: "text-orange-500 bg-orange-50 ring-orange-300" },
  { value: 1, label: "Tidak nyaman", Icon: Angry, active: "text-rose-500 bg-rose-50 ring-rose-300" },
];

const ROW = "flex items-center gap-2 sm:justify-end";
const LABEL = `${REPORT_SERIF} text-[13px] font-medium text-stone-700`;
const INACTIVE = "text-stone-300";

export const GradeRow = ({ score }: { score: number }) => {
  const activeGrade = scoreToGrade(score);

  return (
    <div className={ROW}>
      <span className={LABEL}>Nilai:</span>
      <div role="img" aria-label={`${activeGrade}, ${score} dari 5`} className="flex items-center gap-1">
        {GRADES.map(({ label, active }) => (
          <span
            key={label}
            className={`${REPORT_SERIF} inline-flex h-6 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
              label === activeGrade ? `${active} ring-2` : INACTIVE
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <span aria-hidden="true" className="text-[11px] text-stone-500">
        ({score}/5)
      </span>
    </div>
  );
};

export const MoodRow = ({ score }: { score: number }) => {
  const activeLabel = MOODS.find(({ value }) => value === score)?.label ?? "Tidak diketahui";

  return (
    <div className={ROW}>
      <span className={LABEL}>Mood:</span>
      <div role="img" aria-label={`${activeLabel}, ${score} dari 5`} className="flex items-center gap-1">
        {MOODS.map(({ value, label, Icon, active }) => (
          <span
            key={value}
            title={label}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
              value === score ? `${active} ring-2` : INACTIVE
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={value === score ? 2.25 : 1.75} />
          </span>
        ))}
      </div>
    </div>
  );
};
