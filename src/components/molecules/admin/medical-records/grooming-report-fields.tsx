"use client";

import { useEffect, useRef } from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from "react-hook-form";
import { BaseInput } from "@/src/components/atoms/input";
import { cn } from "@/lib/utils";
import { useGroomingOptionsQuery } from "@/src/services/query/user/grooming-reports";
import { calculateGroomingNextDue } from "@/src/utils/medical/grooming-form";
import type { GroomingFormValues } from "@/src/utils/medical/grooming-form";
import type { MedicalRecordsFormValues } from "@/src/utils/medical/record-form";
import { ChecklistInput, ScoreInput } from "./grooming-report-inputs";

const inputClass = (hasError: boolean) =>
  cn(
    "h-11 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#d6c3a5]/50",
    hasError && "border-[#DC2626] focus:ring-[#DC2626]/20",
  );

interface GroomingReportFieldsProps {
  index: number;
  idPrefix: string;
  control: Control<MedicalRecordsFormValues>;
  setValue: UseFormSetValue<MedicalRecordsFormValues>;
  /** Errors of the grooming report (`records.N.grooming`). */
  errors?: FieldErrors<Record<string, unknown>>;
  /** A report is already stored: it can be edited but not removed from here. */
  hasStoredReport: boolean;
}

const messageOf = (errors: GroomingReportFieldsProps["errors"], key: string) =>
  (errors?.[key] as { message?: string } | undefined)?.message;

// The grooming report card (what the owner sees) of one GROOMING record
const GroomingReportFields = ({
  index,
  idPrefix,
  control,
  setValue,
  errors,
  hasStoredReport,
}: GroomingReportFieldsProps) => {
  const base = `records.${index}` as const;
  const report = useWatch({ control, name: `${base}.grooming` });
  const administeredAt = useWatch({ control, name: `${base}.administered_at` });
  const nextDueDate = useWatch({ control, name: `${base}.next_due_date` });
  const options = useGroomingOptionsQuery(true);
  const lastAutoDate = useRef<string | null>(null);

  const enabled = report?.enabled ?? false;
  const weeks = report?.recommended_interval_weeks;

  // The next visit follows from the date and interval, until the admin types a date of their own.
  // It only reacts when one of those two CHANGES: opening an old record must not touch its date,
  // and clearing the date by hand must not bring the suggestion back.
  const nextDueRef = useRef(nextDueDate);
  useEffect(() => {
    nextDueRef.current = nextDueDate;
  }, [nextDueDate]);
  const previousInputs = useRef({ administeredAt, weeks });
  useEffect(() => {
    const previous = previousInputs.current;
    if (previous.administeredAt === administeredAt && previous.weeks === weeks)
      return;
    previousInputs.current = { administeredAt, weeks };
    if (!enabled) return;
    const current = nextDueRef.current;
    if (current && current !== lastAutoDate.current) return;
    const suggested = calculateGroomingNextDue(administeredAt, weeks);
    lastAutoDate.current = suggested;
    setValue(`${base}.next_due_date`, suggested ?? "");
  }, [enabled, administeredAt, weeks, base, setValue]);

  const set = <K extends keyof GroomingFormValues>(
    key: K,
    value: GroomingFormValues[K],
  ) =>
    setValue(
      `${base}.grooming`,
      { ...report, [key]: value },
      { shouldDirty: true, shouldValidate: true },
    );

  return (
    <fieldset className="grid gap-4 rounded-lg border border-[#F5D0FE] bg-[#FDF4FF]/40 p-3">
      <legend className="px-1 text-sm font-semibold text-[#A21CAF]">
        Grooming report
      </legend>

      {!hasStoredReport && (
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#374151]">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => set("enabled", event.target.checked)}
            className="h-4 w-4 cursor-pointer accent-[#5C4A2A]"
          />
          Fill in the grooming report for the owner
        </label>
      )}

      {enabled && report && (
        <>
          <div className="grid gap-1.5">
            <label
              htmlFor={`${idPrefix}-groomer_name`}
              className="text-sm font-medium text-[#374151]"
            >
              Groomer <span className="text-[#DC2626]">*</span>
            </label>
            <BaseInput
              id={`${idPrefix}-groomer_name`}
              placeholder="e.g., Rina"
              aria-invalid={!!messageOf(errors, "groomer_name")}
              className={inputClass(!!messageOf(errors, "groomer_name"))}
              value={report.groomer_name}
              onChange={(event) => set("groomer_name", event.target.value)}
            />
            {messageOf(errors, "groomer_name") && (
              <p className="text-xs text-[#B91C1C]">
                {messageOf(errors, "groomer_name")}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreInput
              id={`${idPrefix}-grade`}
              label="Grade"
              value={report.grade}
              error={messageOf(errors, "grade")}
              onChange={(value) => set("grade", value)}
            />
            <ScoreInput
              id={`${idPrefix}-mood`}
              label="Mood"
              value={report.mood}
              error={messageOf(errors, "mood")}
              onChange={(value) => set("mood", value)}
            />
          </div>

          {options.isLoading && (
            <p role="status" className="text-xs text-[#6B7280]">
              Loading checklist…
            </p>
          )}
          {options.isError && (
            <p role="alert" className="text-xs text-[#B91C1C]">
              The checklist could not be loaded.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => options.refetch()}
              >
                Try again
              </button>
            </p>
          )}
          {options.data && (
            <>
              {(["ears", "coat", "eyes", "nails"] as const).map((name) => (
                <div key={name} className="grid gap-2">
                  <ChecklistInput
                    name={name}
                    title={name.charAt(0).toUpperCase() + name.slice(1)}
                    options={options.data[name]}
                    value={report[name]}
                    idPrefix={idPrefix}
                    onChange={(value) => set(name, value)}
                  />
                  {name === "nails" && report.nails.includes("OTHER") && (
                    <OtherText
                      id={`${idPrefix}-nails_other`}
                      label="Other nail condition"
                      value={report.nails_other}
                      error={messageOf(errors, "nails_other")}
                      onChange={(value) => set("nails_other", value)}
                    />
                  )}
                </div>
              ))}
              <ChecklistInput
                name="teeth"
                title="Teeth"
                options={options.data.teeth}
                value={report.teeth}
                idPrefix={idPrefix}
                onChange={(value) => set("teeth", value)}
              />
              <div className="grid gap-2">
                <ChecklistInput
                  name="treatments"
                  title="Treatments done"
                  options={options.data.treatments}
                  value={report.treatments}
                  idPrefix={idPrefix}
                  onChange={(value) => set("treatments", value)}
                />
                {report.treatments.includes("OTHER") && (
                  <OtherText
                    id={`${idPrefix}-treatment_other`}
                    label="Other treatment"
                    value={report.treatment_other}
                    error={messageOf(errors, "treatment_other")}
                    onChange={(value) => set("treatment_other", value)}
                  />
                )}
              </div>
            </>
          )}

          <div className="grid gap-1.5 sm:max-w-xs">
            <label
              htmlFor={`${idPrefix}-interval`}
              className="text-sm font-medium text-[#374151]"
            >
              Recommended grooming every (weeks)
            </label>
            <Controller
              control={control}
              name={`${base}.grooming.recommended_interval_weeks`}
              render={({ field }) => (
                <BaseInput
                  id={`${idPrefix}-interval`}
                  aria-invalid={
                    !!messageOf(errors, "recommended_interval_weeks")
                  }
                  type="number"
                  min={1}
                  max={52}
                  placeholder="e.g., 4"
                  className={inputClass(
                    !!messageOf(errors, "recommended_interval_weeks"),
                  )}
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value === ""
                        ? undefined
                        : event.target.valueAsNumber,
                    )
                  }
                />
              )}
            />
            {messageOf(errors, "recommended_interval_weeks") ? (
              <p className="text-xs text-[#B91C1C]">
                {messageOf(errors, "recommended_interval_weeks")}
              </p>
            ) : (
              <p className="text-xs text-[#6B7280]">
                Fills in the next due date below; you can still change it.
              </p>
            )}
          </div>
        </>
      )}
    </fieldset>
  );
};

interface OtherTextProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const OtherText = ({ id, label, value, error, onChange }: OtherTextProps) => (
  <div className="grid gap-1.5 sm:max-w-sm">
    <label htmlFor={id} className="text-xs font-medium text-[#374151]">
      {label} <span className="text-[#DC2626]">*</span>
    </label>
    <BaseInput
      id={id}
      aria-invalid={!!error}
      className={inputClass(!!error)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
  </div>
);

export default GroomingReportFields;
