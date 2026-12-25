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
    SEE_VET: "Perlu diperiksa dokter",
  },
  coat: {
    SILKY_SMOOTH: "Halus berkilau",
    DRY: "Kering",
    GREASY: "Berminyak",
    TANGLED: "Kusut",
    MATTED: "Menggumpal",
  },
  eyes: {
    PERFECT: "Sempurna",
    LITTLE_IRRITATED: "Sedikit iritasi",
    GOOPY: "Berbelek",
    SEE_VET: "Perlu diperiksa dokter",
  },
  nails: {
    PERFECT: "Sempurna",
    LONG: "Panjang",
    SHARP: "Tajam",
    OTHER: "Lainnya",
  },
  teeth: {
    PERFECT: "Sempurna",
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

// Findings the owner should act on, not just read
const ATTENTION_CODES = new Set(["SEE_VET", "MATTED"]);

export interface IChecklistItem {
  code: string;
  label: string;
  /** Worth the owner's attention (e.g. should see a vet). */
  attention: boolean;
}

const prettifyCode = (code: string): string => {
  const text = code.toLowerCase().replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const getChecklistLabel = (
  name: GroomingChecklistName,
  code: string,
  options?: IGroomingOptions | null,
): string =>
  LABELS[name][code] ??
  options?.[name].find((option) => option.value === code)?.label ??
  prettifyCode(code);

/** Ticked codes of one checklist as labelled items; the free text replaces a bare "Lainnya". */
export const buildChecklistItems = (
  name: GroomingChecklistName,
  codes: string[],
  otherText: string | null,
  options?: IGroomingOptions | null,
): IChecklistItem[] =>
  codes.map((code) => {
    const label = getChecklistLabel(name, code, options);
    return {
      code,
      label: code === "OTHER" && otherText ? `${label}: ${otherText}` : label,
      attention: ATTENTION_CODES.has(code),
    };
  });

export const GROOMING_CONDITION_SECTIONS: {
  name: Exclude<GroomingChecklistName, "treatments">;
  title: string;
}[] = [
  { name: "ears", title: "Telinga" },
  { name: "coat", title: "Bulu" },
  { name: "eyes", title: "Mata" },
  { name: "nails", title: "Kuku" },
  { name: "teeth", title: "Gigi" },
];

export const getConditionItems = (
  report: IGroomingReport,
  name: Exclude<GroomingChecklistName, "treatments">,
  options?: IGroomingOptions | null,
): IChecklistItem[] =>
  buildChecklistItems(
    name,
    report.conditions[name],
    name === "nails" ? report.conditions.nails_other : null,
    options,
  );

const SCORE_MAX = 5;

/** One flag per star: filled up to the score, clamped to the 1..5 range the API promises. */
export const buildScoreSlots = (score: number, max: number = SCORE_MAX): boolean[] => {
  const filled = Math.min(Math.max(Math.round(score), 0), max);
  return Array.from({ length: max }, (_, index) => index < filled);
};

export const formatInterval = (weeks: number | null): string | null =>
  weeks === null ? null : `Setiap ${weeks} minggu`;
