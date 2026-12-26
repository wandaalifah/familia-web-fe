import type {
  GroomingChecklistName,
  IGroomingOptions,
  IGroomingReport,
} from "@/src/interfaces/user/grooming-reports";

// Indonesian labels for the codes the API sends. A code that is missing here (a new one added
// by the backend) falls back to the label from GET /grooming/options, then to the code itself.
const LABELS: Record<GroomingChecklistName, Record<string, string>> = {
  ears: {
    CLEAN: "Bersih",
    HAIRY: "Berbulu lebat",
    WAXY: "Berkerak",
    DIRTY: "Kotor",
    SEE_VET: "Perlu ke dokter",
  },
  coat: {
    SILKY_SMOOTH: "Halus & lembut",
    DRY: "Kering",
    GREASY: "Berminyak",
    TANGLED: "Kusut",
    MATTED: "Gimbal",
  },
  eyes: {
    PERFECT: "Bersih",
    LITTLE_IRRITATED: "Sedikit iritasi",
    GOOPY: "Berair / belekan",
    SEE_VET: "Perlu ke dokter",
  },
  nails: {
    PERFECT: "Rapi",
    LONG: "Panjang",
    SHARP: "Tajam",
    OTHER: "Lainnya",
  },
  teeth: {
    PERFECT: "Bersih",
    LITTLE_TARTAR: "Sedikit karang gigi",
    SEE_VET: "Perlu diperiksa dokter",
  },
  treatments: {
    BATH: "Mandi",
    HAIRCUT: "Potong bulu",
    EAR_CLEANING: "Bersihkan telinga",
    TEETH_BRUSHING: "Sikat gigi",
    ANAL_GLAND_EXPRESSION: "Kuras kelenjar anal",
    NAIL_TRIMMING: "Potong kuku",
    PAW_TRIM: "Rapikan bulu kaki",
    VITAMIN: "Vitamin",
    OTHER: "Lainnya",
  },
};

const OTHER_CODE = "OTHER";
// Findings the owner should act on, not just read
const ATTENTION_CODES = new Set(["SEE_VET", "MATTED"]);

export type GroomingConditionName = Exclude<GroomingChecklistName, "treatments">;

export interface IChecklistRow {
  code: string;
  label: string;
  /** The free text of a ticked "Lainnya". */
  detail: string | null;
  checked: boolean;
  /** Worth the owner's attention (e.g. should see a vet). */
  attention: boolean;
}

const prettifyCode = (code: string): string => {
  const text = code.toLowerCase().replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const getChecklistLabel = (
  name: GroomingChecklistName,
  code: string,
  options?: IGroomingOptions | null,
): string =>
  LABELS[name][code] ??
  options?.[name].find((option) => option.value === code)?.label ??
  prettifyCode(code);

export const GROOMING_CONDITION_SECTIONS: {
  name: GroomingConditionName;
  title: string;
}[] = [
  { name: "ears", title: "Telinga" },
  { name: "coat", title: "Bulu" },
  { name: "eyes", title: "Mata" },
  { name: "nails", title: "Kuku" },
  { name: "teeth", title: "Gigi" },
];

/**
 * Every finding of one checklist, ticked or not. A code this file does not know yet (from the
 * options or the report itself) is listed too, so a ticked finding is never hidden.
 */
export const buildConditionRows = (
  report: IGroomingReport,
  name: GroomingConditionName,
  options?: IGroomingOptions | null,
): IChecklistRow[] => {
  const ticked = report.conditions[name];
  const codes = new Set([
    ...Object.keys(LABELS[name]),
    ...(options?.[name].map((option) => option.value) ?? []),
    ...ticked,
  ]);

  return [...codes].map((code) => {
    const checked = ticked.includes(code);
    return {
      code,
      label: getChecklistLabel(name, code, options),
      detail:
        checked && name === "nails" && code === OTHER_CODE ? report.conditions.nails_other : null,
      checked,
      attention: checked && ATTENTION_CODES.has(code),
    };
  });
};

/** The treatments given as one line: "Mandi • Sikat gigi • Lainnya: Obat kutu". */
export const formatTreatments = (
  report: IGroomingReport,
  options?: IGroomingOptions | null,
): string =>
  report.treatments
    .map((code) => {
      const label = getChecklistLabel("treatments", code, options);
      return code === OTHER_CODE && report.treatment_other
        ? `${label}: ${report.treatment_other}`
        : label;
    })
    .join(" • ");

export type GroomingGrade = "A+" | "B+" | "C+" | "D+";

/** The 1..5 score as the grade printed on the card; 1 and 2 are both D+. */
export const scoreToGrade = (score: number): GroomingGrade => {
  if (score >= 5) return "A+";
  if (score >= 4) return "B+";
  if (score >= 3) return "C+";
  return "D+";
};
