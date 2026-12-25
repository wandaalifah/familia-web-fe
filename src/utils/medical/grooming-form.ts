import * as yup from "yup";
import type {
  IGroomingDetail,
  IGroomingDetailInput,
} from "@/src/interfaces/admin/medical-records/list";
import type { GroomingChecklistName } from "@/src/interfaces/user/grooming-reports";

export const MIN_GROOMING_SCORE = 1;
export const MAX_GROOMING_SCORE = 5;
export const MAX_INTERVAL_WEEKS = 52;
const DAYS_PER_WEEK = 7;

/** The "all good" tick of a checklist: it cannot be combined with another tick of that list. */
export const EXCLUSIVE_CODES: Partial<Record<GroomingChecklistName, string>> = {
  ears: "CLEAN",
  coat: "SILKY_SMOOTH",
  eyes: "PERFECT",
  nails: "PERFECT",
  teeth: "PERFECT",
};

const OTHER_CODE = "OTHER";

/** One record's grooming report as the form holds it. `enabled` = the report is filled in. */
export interface GroomingFormValues {
  enabled: boolean;
  groomer_name: string;
  grade: number | undefined;
  mood: number | undefined;
  ears: string[];
  coat: string[];
  eyes: string[];
  nails: string[];
  nails_other: string;
  teeth: string[];
  treatments: string[];
  treatment_other: string;
  recommended_interval_weeks: number | undefined;
}

export const getEmptyGroomingValues = (groomerName = ""): GroomingFormValues => ({
  enabled: true,
  groomer_name: groomerName,
  grade: undefined,
  mood: undefined,
  ears: [],
  coat: [],
  eyes: [],
  nails: [],
  nails_other: "",
  teeth: [],
  treatments: [],
  treatment_other: "",
  recommended_interval_weeks: undefined,
});

/** Edit mode: the stored report, or an empty and switched-off one for a record that has none. */
export const groomingToFormValues = (
  detail: IGroomingDetail | null | undefined,
  fallbackGroomer: string,
): GroomingFormValues =>
  detail
    ? {
        enabled: true,
        groomer_name: detail.groomer_name,
        grade: detail.grade,
        mood: detail.mood,
        ears: detail.ears,
        coat: detail.coat,
        eyes: detail.eyes,
        nails: detail.nails,
        nails_other: detail.nails_other ?? "",
        teeth: detail.teeth,
        treatments: detail.treatments,
        treatment_other: detail.treatment_other ?? "",
        recommended_interval_weeks: detail.recommended_interval_weeks ?? undefined,
      }
    : { ...getEmptyGroomingValues(fallbackGroomer), enabled: false };

/**
 * Ticks or unticks `code`. Ticking an "all good" code drops the others of that list, and ticking
 * any other code drops the "all good" one, so the list never breaks the server's rule.
 */
export const toggleChecklistCode = (
  name: GroomingChecklistName,
  current: string[],
  code: string,
): string[] => {
  if (current.includes(code)) return current.filter((item) => item !== code);
  const exclusive = EXCLUSIVE_CODES[name];
  if (exclusive && code === exclusive) return [code];
  return [...current.filter((item) => item !== exclusive), code];
};

const requiredScore = (label: string) =>
  yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .typeError(`${label} is required`)
    .integer()
    .min(MIN_GROOMING_SCORE, `${label} is required`)
    .max(MAX_GROOMING_SCORE, `${label} must be at most ${MAX_GROOMING_SCORE}`)
    .required(`${label} is required`);

const hasOther = (codes: unknown): boolean =>
  Array.isArray(codes) && codes.includes(OTHER_CODE);

const checklist = () => yup.array().of(yup.string().required()).default([]);

export const groomingFormSchema = yup.object({
  enabled: yup.boolean().default(true),
  // A report that is switched off is not validated and not sent
  groomer_name: yup
    .string()
    .trim()
    .default("")
    .when("enabled", {
      is: true,
      then: (base) => base.required("Groomer name is required"),
    }),
  grade: yup.number().optional().when("enabled", {
    is: true,
    then: () => requiredScore("Grade"),
  }),
  mood: yup.number().optional().when("enabled", {
    is: true,
    then: () => requiredScore("Mood"),
  }),
  ears: checklist(),
  coat: checklist(),
  eyes: checklist(),
  nails: checklist(),
  nails_other: yup
    .string()
    .trim()
    .default("")
    .when(["enabled", "nails"], ([enabled, nails], base) =>
      enabled && hasOther(nails) ? base.required("Describe the other nail condition") : base,
    ),
  teeth: checklist(),
  treatments: checklist(),
  treatment_other: yup
    .string()
    .trim()
    .default("")
    .when(["enabled", "treatments"], ([enabled, treatments], base) =>
      enabled && hasOther(treatments) ? base.required("Describe the other treatment") : base,
    ),
  recommended_interval_weeks: yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .typeError("Interval must be a number")
    .integer("Interval must be a whole number of weeks")
    .min(1, "Interval must be at least 1 week")
    .max(MAX_INTERVAL_WEEKS, `Interval must be at most ${MAX_INTERVAL_WEEKS} weeks`)
    .optional(),
});

/** The `grooming` object for the API; null when the report is switched off. */
export const buildGroomingBody = (
  values: GroomingFormValues,
): IGroomingDetailInput | null => {
  if (!values.enabled) return null;
  return {
    groomer_name: values.groomer_name.trim(),
    grade: values.grade as number,
    mood: values.mood as number,
    ears: values.ears,
    coat: values.coat,
    eyes: values.eyes,
    nails: values.nails,
    // The text is only valid with OTHER, so a stale one is dropped instead of rejected
    nails_other: hasOther(values.nails) ? values.nails_other.trim() : null,
    teeth: values.teeth,
    treatments: values.treatments,
    treatment_other: hasOther(values.treatments) ? values.treatment_other.trim() : null,
    recommended_interval_weeks: values.recommended_interval_weeks ?? null,
  };
};

const pad = (value: number) => String(value).padStart(2, "0");

/** Grooming date (+ weeks x 7 days) as `YYYY-MM-DD`; null when either is missing or invalid. */
export const calculateGroomingNextDue = (
  administeredAt: string,
  weeks: number | undefined,
): string | null => {
  if (!administeredAt || !weeks || weeks < 1) return null;
  const base = new Date(`${administeredAt.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return null;
  base.setUTCDate(base.getUTCDate() + weeks * DAYS_PER_WEEK);
  return `${base.getUTCFullYear()}-${pad(base.getUTCMonth() + 1)}-${pad(base.getUTCDate())}`;
};

/** The report to send for a record: only GROOMING records carry one, and only when it is filled in. */
export const buildRecordGrooming = (
  type: string,
  values: GroomingFormValues,
): IGroomingDetailInput | undefined =>
  type === "GROOMING" ? (buildGroomingBody(values) ?? undefined) : undefined;
