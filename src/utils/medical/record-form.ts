import * as yup from "yup";
import { MedicalRecordType } from "@/src/interfaces/admin/medical-records/list";
import { nowDateTimeLocal } from "./datetime";
import {
  getEmptyGroomingValues,
  groomingFormSchema,
  type GroomingFormValues,
} from "./grooming-form";

interface NumberLimits {
  moreThan?: number;
  min?: number;
  max?: number;
}

// Blank input = not recorded (undefined). The limits mirror the server so a wrong value is
// reported next to its field instead of as a failed request.
const optionalNumber = (label: string, { moreThan, min, max }: NumberLimits) => {
  let schema = yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .typeError(`${label} must be a number`);

  if (moreThan !== undefined) {
    schema = schema.moreThan(moreThan, `${label} must be greater than ${moreThan}`);
  }
  if (min !== undefined) {
    schema = schema.min(min, `${label} must be at least ${min}`);
  }
  if (max !== undefined) {
    schema = schema.max(max, `${label} must be at most ${max}`);
  }
  return schema.optional();
};

// Both values come from inputs without a meaningful time zone: "YYYY-MM-DD" (discharge date)
// and "YYYY-MM-DDTHH:mm" (administered), so they are compared by calendar day.
const isDischargeOnOrAfterAdministered = (
  dischargedAt: string,
  administeredAt: string,
): boolean => dischargedAt >= administeredAt.slice(0, 10);

export const medicalRecordSchema = yup.object({
  petId: yup.string().required("Patient (Pet) is required"),
  type: yup
    .mixed<MedicalRecordType>()
    .oneOf(["VACCINE", "DEWORMING", "GROOMING", "RAWAT_INAP", "RAWAT_JALAN"])
    .required("Record type is required"),
  title: yup.string().trim().required("Treatment title is required"),
  vaccine_name: yup.string().when("type", {
    is: "VACCINE",
    then: (schema) =>
      schema.trim().required("Vaccine name is required for vaccine records"),
    otherwise: (schema) => schema.optional().default(""),
  }),
  // Blank = automatic (previous doses of the same vaccine + 1)
  dose_number: yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .integer("Dose must be a whole number")
    .min(1, "Dose starts at 1")
    .optional(),
  administered_at: yup.string().required("Treatment date is required"),
  next_due_date: yup.string().optional().default(""),
  discharged_at: yup
    .string()
    .optional()
    .default("")
    .test(
      "not-before-administered",
      "Discharge date cannot be earlier than the administered date",
      function (value) {
        const { type, administered_at } = this.parent as {
          type?: string;
          administered_at?: string;
        };
        if (type !== "RAWAT_INAP" || !value || !administered_at) return true;
        return isDischargeOnOrAfterAdministered(value, administered_at);
      },
    ),
  doctor_name: yup.string().trim().optional().default(""),
  medical_staff_name: yup.string().trim().optional().default(""),
  complaint: yup.string().trim().optional().default(""),
  clinical_signs: yup.string().trim().optional().default(""),
  diagnosis: yup.string().trim().optional().default(""),
  weight: optionalNumber("Weight", { moreThan: 0, max: 500 }),
  temperature: optionalNumber("Temperature", { min: 20, max: 50 }),
  appetite: yup.string().trim().optional().default(""),
  defecation: yup.string().trim().optional().default(""),
  urination: yup.string().trim().optional().default(""),
  vomiting: yup.string().trim().optional().default(""),
  treatment: yup.string().trim().optional().default(""),
  prescription: yup.string().trim().optional().default(""),
  notes: yup.string().trim().optional().default(""),
  discharge_notes: yup.string().trim().optional().default(""),
  // Only validated for GROOMING records; the other types carry an unused empty report
  grooming: yup
    .mixed<GroomingFormValues>()
    .when("type", {
      is: "GROOMING",
      // yup cannot infer the nested shape through .when(); GroomingFormValues is the source of truth
      then: () => groomingFormSchema as unknown as yup.MixedSchema<GroomingFormValues>,
    })
    .default(() => getEmptyGroomingValues()),
  award_points: yup
    .number()
    .transform((v, orig) => (orig === "" ? 0 : v))
    .min(0, "Points cannot be negative")
    .default(0),
});

/** Values of ONE medical record form (one section of the modal). */
export type MedicalRecordFormValues = yup.InferType<typeof medicalRecordSchema>;

/** Matches the server limit of one batch request. */
export const MAX_RECORDS_PER_SUBMIT = 10;

/** The modal edits a list of records so the same form can hold several sections. */
export const medicalRecordsFormSchema = yup.object({
  records: yup
    .array()
    .of(medicalRecordSchema)
    .min(1, "Add at least one record")
    .max(MAX_RECORDS_PER_SUBMIT, `At most ${MAX_RECORDS_PER_SUBMIT} records at once`)
    .required(),
});

export interface MedicalRecordsFormValues {
  records: MedicalRecordFormValues[];
}

export const getEmptyRecordValues = (): MedicalRecordFormValues => ({
  petId: "",
  type: "RAWAT_JALAN",
  title: "",
  vaccine_name: "",
  dose_number: undefined,
  administered_at: nowDateTimeLocal(),
  next_due_date: "",
  discharged_at: "",
  doctor_name: "",
  medical_staff_name: "",
  complaint: "",
  clinical_signs: "",
  diagnosis: "",
  weight: undefined,
  temperature: undefined,
  appetite: "",
  defecation: "",
  urination: "",
  vomiting: "",
  treatment: "",
  prescription: "",
  notes: "",
  discharge_notes: "",
  award_points: 0,
  grooming: getEmptyGroomingValues(),
});
