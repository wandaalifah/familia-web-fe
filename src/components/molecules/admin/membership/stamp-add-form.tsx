"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Loader2 } from "lucide-react";
import { BaseButton } from "@/src/components/atoms/button";
import { BaseInput } from "@/src/components/atoms/input";
import { cn } from "@/lib/utils";

const NOTE_MAX_LENGTH = 500;
// Midday in Jakarta, so a plain date can never fall on the wrong side of a day boundary
const NOON_JAKARTA = "T12:00:00+07:00";

const todayInJakarta = (): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const addStampSchema = yup.object({
  // Blank means today. A future day is refused here instead of after a server round-trip.
  earned_on: yup
    .string()
    .default("")
    .test("not-future", "The date cannot be in the future", (value) => !value || value <= todayInJakarta()),
  note: yup
    .string()
    .trim()
    .required("Please give a reason")
    .max(NOTE_MAX_LENGTH, `At most ${NOTE_MAX_LENGTH} characters`),
});

export type AddStampValues = yup.InferType<typeof addStampSchema>;

/** The request body fields for a form submission; an empty date means "now". */
export const toStampRequest = (
  values: AddStampValues,
): { earned_at?: string; note: string } => ({
  ...(values.earned_on
    ? { earned_at: new Date(`${values.earned_on}${NOON_JAKARTA}`).toISOString() }
    : {}),
  note: values.note,
});

interface StampAddFormProps {
  /** Resolves true when the stamp was saved; the form keeps what was typed otherwise. */
  onSubmit: (values: AddStampValues) => Promise<boolean>;
}

// Adds a stamp by hand for a grooming that was never entered as a medical record
const StampAddForm = ({ onSubmit }: StampAddFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddStampValues>({
    resolver: yupResolver(addStampSchema),
    mode: "onTouched",
    defaultValues: { earned_on: "", note: "" },
  });

  const submit = async (values: AddStampValues) => {
    if (await onSubmit(values)) reset();
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-3">
      <h4 className="text-sm font-semibold text-[#1A1A1A]">Add a stamp manually</h4>
      <div className="grid gap-1.5">
        <label htmlFor="stamp-earned-on" className="text-sm font-medium text-[#374151]">
          Grooming date (leave blank for today)
        </label>
        <BaseInput
          id="stamp-earned-on"
          type="date"
          max={todayInJakarta()}
          aria-invalid={!!errors.earned_on}
          className="h-10 rounded-lg border-[#D1D5DB] text-sm text-[#1A1A1A]"
          {...register("earned_on")}
        />
        {errors.earned_on && (
          <p className="text-xs text-[#B91C1C]">{errors.earned_on.message}</p>
        )}
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="stamp-note" className="text-sm font-medium text-[#374151]">
          Reason
          <span aria-hidden="true" className="ml-0.5 text-[#DC2626]">*</span>
        </label>
        <textarea
          id="stamp-note"
          rows={2}
          aria-invalid={!!errors.note}
          aria-describedby={errors.note ? "stamp-note-error" : undefined}
          placeholder="e.g. Grooming at another branch, not entered as a record"
          className={cn(
            "w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2",
            errors.note
              ? "border-[#DC2626] focus:ring-[#DC2626]/20"
              : "border-[#D1D5DB] focus:border-[#1A1A1A] focus:ring-[#d6c3a5]/50",
          )}
          {...register("note")}
        />
        {errors.note && (
          <p id="stamp-note-error" className="text-xs text-[#B91C1C]">
            {errors.note.message}
          </p>
        )}
      </div>
      <BaseButton type="submit" className="h-10 w-fit px-5" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
            Adding…
          </>
        ) : (
          "Add stamp"
        )}
      </BaseButton>
    </form>
  );
};

export default StampAddForm;
