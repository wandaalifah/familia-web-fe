/** Codes of the grooming checklists; the labels come from GET /grooming/options. */
export type GroomingChecklistName = "ears" | "coat" | "eyes" | "nails" | "teeth" | "treatments";

/** GET /user/grooming-reports/detail/:id (the id is the medical record's id). */
export interface IGroomingReport {
  id: string;
  pet_id: string;
  pet_name: string;
  groomer_name: string;
  /** When the grooming happened. */
  date: string;
  /** Overall grade, 1 to 5 (5 is best). */
  grade: number;
  /** The pet's mood during grooming, 1 to 5 (5 is best). */
  mood: number;
  conditions: {
    ears: string[];
    coat: string[];
    eyes: string[];
    nails: string[];
    /** Free text, only filled when `nails` has OTHER. */
    nails_other: string | null;
    teeth: string[];
  };
  treatments: string[];
  /** Free text, only filled when `treatments` has OTHER. */
  treatment_other: string | null;
  recommended_interval_weeks: number | null;
  next_appointment: string | null;
  /** The medical record's notes; visible to the customer. */
  notes: string | null;
}

export interface IGroomingOption {
  value: string;
  label: string;
  /** An "all good" tick that cannot be combined with another one in the same checklist. */
  exclusive: boolean;
}

/** GET /grooming/options */
export interface IGroomingOptions {
  score: { min: number; max: number };
  ears: IGroomingOption[];
  coat: IGroomingOption[];
  eyes: IGroomingOption[];
  nails: IGroomingOption[];
  teeth: IGroomingOption[];
  treatments: IGroomingOption[];
}
