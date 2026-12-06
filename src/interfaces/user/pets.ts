export type MedicalRecordType =
  | "VACCINE"
  | "DEWORMING"
  | "GROOMING"
  | "RAWAT_INAP"
  | "RAWAT_JALAN";

/** GET /user/pets and GET /user/pets/:id */
export interface IUserPet {
  id: string;
  name: string;
  species: string | null;
  breed: string | null;
  birth_date: string | null;
  is_neutered: boolean | null;
  avatar: string | null;
  created_at: string;
  updated_at: string;
  last_visit_at: string | null;
  /** Kilograms, from the latest record that has a weight. */
  latest_weight: number | null;
  records_count: number;
  vaccines_count: number;
}

export interface IGetPetMedicalRecordsQuery {
  page: number;
  limit: number;
  type?: MedicalRecordType;
}

/** GET /user/pets/:id/medical-records item. Clinical fields may be null. */
export interface IPetMedicalRecord {
  id: string;
  petId: string;
  type: MedicalRecordType;
  title: string;
  complaint: string | null;
  clinical_signs: string | null;
  diagnosis: string | null;
  /** Kilograms. */
  weight: number | null;
  /** Degrees Celsius. */
  temperature: number | null;
  appetite: string | null;
  defecation: string | null;
  urination: string | null;
  vomiting: string | null;
  treatment: string | null;
  /** One free-text string, not a list. */
  prescription: string | null;
  notes: string | null;
  vaccine_name: string | null;
  dose_number: number | null;
  administered_at: string;
  discharged_at: string | null;
  discharge_notes: string | null;
  next_due_date: string | null;
  doctor_name: string | null;
  medical_staff_name: string | null;
  has_grooming_report: boolean;
}

export type VaccineStatus = "COMPLETED" | "UPCOMING" | "OVERDUE";

/** GET /user/pets/:id/vaccines item. */
export interface IPetVaccine {
  id: string;
  vaccine_name: string | null;
  dose_number: number | null;
  administered_at: string;
  next_due_date: string | null;
  doctor_name: string | null;
  status: VaccineStatus;
}
