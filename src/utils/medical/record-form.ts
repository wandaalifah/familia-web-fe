import * as yup from "yup";
import { MedicalRecordType } from "@/src/interfaces/admin/medical-records/list";
import { nowDateTimeLocal } from "./datetime";

// Blank input = not recorded (undefined), otherwise a non-negative number.
const optionalNumber = (label: string) =>
  yup
    .number()
    .transform((value, original) =>
      original === "" || original == null ? undefined : value,
    )
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .optional();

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
  discharged_at: yup.string().optional().default(""),
  doctor_name: yup.string().trim().optional().default(""),
  medical_staff_name: yup.string().trim().optional().default(""),
  complaint: yup.string().trim().optional().default(""),
  clinical_signs: yup.string().trim().optional().default(""),
  diagnosis: yup.string().trim().optional().default(""),
  weight: optionalNumber("Weight"),
  temperature: optionalNumber("Temperature"),
  appetite: yup.string().trim().optional().default(""),
  defecation: yup.string().trim().optional().default(""),
  urination: yup.string().trim().optional().default(""),
  vomiting: yup.string().trim().optional().default(""),
  treatment: yup.string().trim().optional().default(""),
  prescription: yup.string().trim().optional().default(""),
  notes: yup.string().trim().optional().default(""),
  discharge_notes: yup.string().trim().optional().default(""),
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
});
