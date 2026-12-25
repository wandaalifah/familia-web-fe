"use client";

import { useState } from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import { ChevronDown, Info, Trash2, TriangleAlert } from "lucide-react";
import { BaseInput } from "@/src/components/atoms/input";
import { cn } from "@/lib/utils";
import ClinicalFields, {
  VitalsFields,
  type RecordFieldRegister,
} from "./clinical-fields";
import GroomingReportFields from "./grooming-report-fields";
import SearchableSelect from "../../global/searchable-select";
import { useVaccineCatalogQuery } from "@/src/services/query/admin/medical-records/vaccines";
import { useMedicalRecordPetOptionsQuery } from "@/src/services/query/admin/medical-records/pet-options";
import {
  BASIC_VACCINE_DOSES,
  calculateNextDueDate,
  hasAutoNextDueDate,
} from "@/src/utils/medical/next-due";
import type {
  MedicalRecordFormValues,
  MedicalRecordsFormValues,
} from "@/src/utils/medical/record-form";

const TYPE_LABELS: Record<MedicalRecordFormValues["type"], string> = {
  RAWAT_JALAN: "Rawat Jalan",
  VACCINE: "Vaccine",
  DEWORMING: "Deworming",
  GROOMING: "Grooming",
  RAWAT_INAP: "Rawat Inap",
};

const inputClass = (hasError: boolean) =>
  cn(
    "h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#d6c3a5]/50",
    hasError && "border-[#DC2626] focus:ring-[#DC2626]/20",
  );

interface RecordFormSectionProps {
  /** Position of this record in the modal's `records` list. */
  index: number;
  control: Control<MedicalRecordsFormValues>;
  register: UseFormRegister<MedicalRecordsFormValues>;
  setValue: UseFormSetValue<MedicalRecordsFormValues>;
  /** The record already has a stored grooming report (edit mode). */
  hasStoredReport?: boolean;
  errors: FieldErrors<MedicalRecordFormValues> | undefined;
  isEdit: boolean;
  /** Display-only patient info for edit mode, where the patient can't be changed. */
  selectedPet?: { label: string; species: string | null };
  /** Card with a numbered header (collapse / remove); off for the single edit form. */
  showHeader?: boolean;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  /** Omit when this is the only record, so it can't be removed. */
  onRemove?: () => void;
  /** Problem the server reported for this record as a whole (not tied to one field). */
  serverError?: string;
}

/**
 * The complete form of ONE medical record, including its own patient picker.
 * Every piece of state here (pet search, picked pet, vaccine catalog) belongs to
 * this section, so several sections can be shown together without affecting each other.
 */
const RecordFormSection = ({
  index,
  control,
  register,
  setValue,
  hasStoredReport = false,
  errors = {},
  isEdit,
  selectedPet,
  showHeader = false,
  collapsed = false,
  onToggleCollapsed,
  onRemove,
  serverError,
}: RecordFormSectionProps) => {
  const idPrefix = `record-${index}`;
  const field = <K extends keyof MedicalRecordFormValues>(name: K) =>
    `records.${index}.${name}` as const;
  const registerField: RecordFieldRegister = (name) => register(field(name));

  const selectedType = useWatch({ control, name: field("type") });
  const selectedPetId = useWatch({ control, name: field("petId") });
  const selectedVaccine = useWatch({ control, name: field("vaccine_name") });
  const administeredAt = useWatch({ control, name: field("administered_at") });
  const doseNumber = useWatch({ control, name: field("dose_number") });
  const groomingEnabled = useWatch({ control, name: field("grooming") })?.enabled ?? false;
  const isClinicalType =
    selectedType === "RAWAT_JALAN" || selectedType === "RAWAT_INAP";

  // Search is debounced inside SearchableSelect; empty search lists the first 10 patients.
  const [petSearch, setPetSearch] = useState("");
  // Remember the picked pet's species: it can drop out of the options as the search changes.
  const [pickedPet, setPickedPet] = useState<{
    id: string;
    name: string;
    species: string | null;
  } | null>(null);

  const petOptionsQuery = useMedicalRecordPetOptionsQuery(petSearch, !isEdit);
  const petOptions = petOptionsQuery.data ?? [];

  const pickedSpecies =
    pickedPet && pickedPet.id === selectedPetId
      ? pickedPet.species
      : petOptions.find((pet) => pet.id === selectedPetId)?.species;
  const selectedSpecies = isEdit
    ? (selectedPet?.species ?? undefined)
    : (pickedSpecies ?? undefined);
  const catalog = useVaccineCatalogQuery(selectedSpecies);
  const vaccineOptions = catalog.data ?? [];
  // A legacy vaccine name outside the catalog stays selectable so editing never blanks it
  const hasLegacyVaccine =
    Boolean(selectedVaccine) &&
    !vaccineOptions.some((vaccine) => vaccine.name === selectedVaccine);

  const autoNextDueDate = hasAutoNextDueDate(selectedType)
    ? calculateNextDueDate(selectedType, administeredAt, doseNumber)
    : null;

  const patientName = isEdit ? selectedPet?.label : pickedPet?.name;
  const summary = `${patientName ?? "No patient selected"} · ${TYPE_LABELS[selectedType]}`;
  const hasErrors = Object.keys(errors).length > 0 || Boolean(serverError);

  return (
    <section
      data-record-index={index}
      aria-label={`Record ${index + 1}`}
      className={cn(
        // min-w-0 lets the truncated summary shrink instead of widening the grid track
        "min-w-0",
        showHeader &&
          "grid grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border bg-white p-4",
        showHeader && (hasErrors ? "border-[#DC2626]" : "border-[#E5E7EB]"),
      )}
    >
      {showHeader && (
        <div className="flex items-center gap-2">
          <button
            id={`${idPrefix}-toggle`}
            type="button"
            aria-expanded={!collapsed}
            aria-controls={`${idPrefix}-content`}
            onClick={onToggleCollapsed}
            className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6c3a5]/50"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d6c3a5]/30 text-xs font-semibold text-[#5C4A2A]">
              {index + 1}
            </span>
            <span className="line-clamp-2 min-w-0 break-words text-sm font-medium text-[#1A1A1A]">
              {summary}
            </span>
            {hasErrors && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-xs font-medium text-[#B91C1C]">
                <TriangleAlert aria-hidden="true" className="h-3 w-3" />
                <span className="sr-only sm:not-sr-only">Needs attention</span>
              </span>
            )}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "ml-auto h-4 w-4 shrink-0 text-[#6B7280] motion-safe:transition-transform",
                !collapsed && "rotate-180",
              )}
            />
          </button>
          {onRemove && (
            <button
              type="button"
              aria-label={`Remove record ${index + 1}`}
              onClick={onRemove}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]/30"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      <div className={cn("grid gap-4", collapsed && "hidden")} id={`${idPrefix}-content`}>
        {serverError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] px-3 py-2.5 text-sm text-[#B91C1C]"
          >
            <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-petId`}
              className="text-sm font-medium text-[#374151]"
            >
              Patient (Pet) <span className="text-[#DC2626]">*</span>
            </label>
            {isEdit ? (
              <p className="flex h-11 items-center rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-3 text-sm text-[#374151]">
                {selectedPet?.label ?? "—"}
              </p>
            ) : (
              <Controller
                name={field("petId")}
                control={control}
                render={({ field: petField }) => (
                  <SearchableSelect
                    id={`${idPrefix}-petId`}
                    value={petField.value as string}
                    onChange={(petId) => {
                      petField.onChange(petId);
                      const pet = petOptions.find((opt) => opt.id === petId);
                      setPickedPet(
                        pet
                          ? { id: pet.id, name: pet.name, species: pet.species }
                          : null,
                      );
                    }}
                    options={petOptions.map((pet) => ({
                      value: pet.id,
                      label: `${pet.name} (${pet.users.first_name} ${pet.users.last_name})`,
                    }))}
                    onSearchChange={setPetSearch}
                    isLoading={petOptionsQuery.isFetching}
                    hasError={!!errors.petId}
                    placeholder="Select patient..."
                    searchPlaceholder="Search patient by name…"
                    emptyText="No patients found"
                  />
                )}
              />
            )}
            {errors.petId && (
              <p className="text-xs text-[#B91C1C]">{errors.petId.message}</p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-type`}
              className="text-sm font-medium text-[#374151]"
            >
              Service Type <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id={`${idPrefix}-type`}
              className={cn(inputClass(!!errors.type), "cursor-pointer")}
              {...register(field("type"))}
            >
              <option value="RAWAT_JALAN">Rawat Jalan (Outpatient)</option>
              <option value="VACCINE">Vaccine</option>
              <option value="DEWORMING">Deworming (Obat Cacing &amp; Kutu)</option>
              <option value="GROOMING">Grooming</option>
              <option value="RAWAT_INAP">Rawat Inap (Inpatient)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-title`}
              className="text-sm font-medium text-[#374151]"
            >
              Treatment / Service Title <span className="text-[#DC2626]">*</span>
            </label>
            <BaseInput
              id={`${idPrefix}-title`}
              placeholder="e.g., Vaksin Tahunan Tricat"
              aria-invalid={!!errors.title}
              className={inputClass(!!errors.title)}
              {...register(field("title"))}
            />
            {errors.title && (
              <p className="text-xs text-[#B91C1C]">{errors.title.message}</p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-doctor_name`}
              className="text-sm font-medium text-[#374151]"
            >
              {selectedType === "RAWAT_INAP"
                ? "Responsible Veterinarian (DPJP)"
                : "Attending Veterinarian"}
            </label>
            <BaseInput
              id={`${idPrefix}-doctor_name`}
              placeholder="e.g., drh. Anisa Putri"
              className={inputClass(!!errors.doctor_name)}
              {...register(field("doctor_name"))}
            />
          </div>
        </div>

        {selectedType === "GROOMING" && (
          <>
            {!groomingEnabled && (
              <div className="grid gap-1.5">
                <label
                  htmlFor={`${idPrefix}-groomer_name`}
                  className="text-sm font-medium text-[#374151]"
                >
                  Groomer
                </label>
                <BaseInput
                  id={`${idPrefix}-groomer_name`}
                  placeholder="e.g., Rina"
                  className={inputClass(!!errors.medical_staff_name)}
                  {...register(field("medical_staff_name"))}
                />
              </div>
            )}
            <GroomingReportFields
              index={index}
              idPrefix={idPrefix}
              control={control}
              setValue={setValue}
              errors={errors.grooming as FieldErrors<Record<string, unknown>> | undefined}
              hasStoredReport={hasStoredReport}
            />
          </>
        )}

        {selectedType === "VACCINE" && (
          <div className="grid gap-3 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/50 p-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <label
                  htmlFor={`${idPrefix}-vaccine_name`}
                  className="text-sm font-medium text-[#1E3A8A]"
                >
                  Vaccine <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id={`${idPrefix}-vaccine_name`}
                  disabled={!selectedSpecies || catalog.isLoading}
                  className={cn(
                    inputClass(!!errors.vaccine_name),
                    "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                  {...register(field("vaccine_name"))}
                >
                  <option value="">
                    {selectedSpecies
                      ? catalog.isLoading
                        ? "Loading vaccines..."
                        : "Select vaccine..."
                      : "Select patient first..."}
                  </option>
                  {hasLegacyVaccine && (
                    <option value={selectedVaccine}>{selectedVaccine} (legacy)</option>
                  )}
                  {vaccineOptions.map((vaccine) => (
                    <option key={vaccine.name} value={vaccine.name}>
                      {vaccine.name} — {vaccine.description}
                    </option>
                  ))}
                </select>
                {errors.vaccine_name && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.vaccine_name.message}
                  </p>
                )}
                {catalog.isError && (
                  <p className="text-xs text-[#B91C1C]">
                    Could not load the vaccine list. Please try again.
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor={`${idPrefix}-dose_number`}
                  className="text-sm font-medium text-[#1E3A8A]"
                >
                  Dose Number
                </label>
                <BaseInput
                  id={`${idPrefix}-dose_number`}
                  type="number"
                  min={1}
                  placeholder="Auto"
                  aria-invalid={!!errors.dose_number}
                  className={inputClass(!!errors.dose_number)}
                  {...register(field("dose_number"))}
                />
                {errors.dose_number && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.dose_number.message}
                  </p>
                )}
              </div>
            </div>

            <p className="flex items-start gap-2 text-xs text-[#1E3A8A]">
              <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Doses 1–{BASIC_VACCINE_DOSES} repeat in 1 month; from dose{" "}
                {BASIC_VACCINE_DOSES + 1} the booster is yearly. Deworming &amp; flea
                treatment must be given at least 7 days before the vaccine, and the owner
                is reminded 14 days before.
              </span>
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-administered_at`}
              className="text-sm font-medium text-[#374151]"
            >
              Administered Date &amp; Time <span className="text-[#DC2626]">*</span>
            </label>
            <BaseInput
              id={`${idPrefix}-administered_at`}
              type="datetime-local"
              aria-invalid={!!errors.administered_at}
              className={inputClass(!!errors.administered_at)}
              {...register(field("administered_at"))}
            />
          </div>

          {selectedType === "RAWAT_INAP" ? (
            <div className="grid gap-1.5">
              <label
                htmlFor={`${idPrefix}-discharged_at`}
                className="text-sm font-medium text-[#374151]"
              >
                Discharged Date (Leave blank if still admitted)
              </label>
              <BaseInput
                id={`${idPrefix}-discharged_at`}
                type="date"
                aria-invalid={!!errors.discharged_at}
                className={inputClass(!!errors.discharged_at)}
                {...register(field("discharged_at"))}
              />
              {errors.discharged_at && (
                <p className="text-xs text-[#B91C1C]">
                  {errors.discharged_at.message}
                </p>
              )}
            </div>
          ) : hasAutoNextDueDate(selectedType) ? (
            <div className="grid gap-1.5">
              <span className="text-sm font-medium text-[#374151]">
                Next Due Date (calculated automatically)
              </span>
              <p className="flex h-11 items-center rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-3 text-sm text-[#374151]">
                {autoNextDueDate ??
                  (selectedType === "VACCINE" ? "Preview after dose is known" : "—")}
              </p>
            </div>
          ) : (
            <div className="grid gap-1.5">
              <label
                htmlFor={`${idPrefix}-next_due_date`}
                className="text-sm font-medium text-[#374151]"
              >
                Next Due / Follow-up Date
              </label>
              <BaseInput
                id={`${idPrefix}-next_due_date`}
                type="date"
                className={inputClass(!!errors.next_due_date)}
                {...register(field("next_due_date"))}
              />
            </div>
          )}
        </div>

        {isClinicalType ? (
          <ClinicalFields
            type={selectedType}
            register={registerField}
            errors={errors}
            idPrefix={idPrefix}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <VitalsFields register={registerField} errors={errors} idPrefix={idPrefix} />
          </div>
        )}

        {selectedType !== "RAWAT_INAP" && (
          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-notes`}
              className="text-sm font-medium text-[#374151]"
            >
              Notes / Post-Treatment Instructions
            </label>
            <textarea
              id={`${idPrefix}-notes`}
              rows={2}
              placeholder="Instructions for pet owner..."
              className="w-full rounded-lg border border-[#D1D5DB] p-3 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#d6c3a5]/50"
              {...register(field("notes"))}
            />
          </div>
        )}

        {!isEdit && (
          <div className="grid gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3">
            <label
              htmlFor={`${idPrefix}-award_points`}
              className="text-sm font-medium text-[#374151]"
            >
              Award Loyalty Points to Owner (Optional)
            </label>
            <BaseInput
              id={`${idPrefix}-award_points`}
              type="number"
              min={0}
              placeholder="0"
              className={inputClass(!!errors.award_points)}
              {...register(field("award_points"))}
            />
            <p className="text-xs text-[#6B7280]">
              Credits the owner&apos;s point balance immediately on save. The owner
              must already have a membership, or saving will fail.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default RecordFormSection;
