"use client";

import { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Layers, Loader2, PencilLine, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { BaseInput } from "@/src/components/atoms/input";
import {
  BaseSelect,
  BaseSelectContent,
  BaseSelectItem,
  BaseSelectTrigger,
  BaseSelectValue,
} from "@/src/components/atoms/select";
import { BENEFIT_FREQUENCIES } from "@/src/utils/common/tier-benefits";
import { cn } from "@/lib/utils";

// A cleared number input gives "" (NaN once cast); treat it as "not set".
const optionalNumber = (label: string) =>
  yup
    .number()
    .transform((value, original) => (original === "" || original == null ? undefined : value))
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .optional();

const benefitSchema = yup.object({
  code: yup.string().optional(),
  label: yup.string().trim().required("Benefit text is required"),
  amount_idr: optionalNumber("Amount"),
  discount_percent: optionalNumber("Discount").max(100, "Discount cannot exceed 100%"),
  frequency: yup.string().optional(),
});

const tierFormSchema = yup.object({
  name: yup.string().trim().required("Tier name is required"),
  description: yup.string().trim().required("Description is required"),
  level: yup
    .number()
    .typeError("Level must be a number")
    .integer("Level must be a whole number")
    .min(1, "Level must be at least 1")
    .required("Level is required"),
  required_points: yup
    .number()
    .typeError("Required points must be a number")
    .integer("Required points must be a whole number")
    .min(0, "Required points cannot be negative")
    .required("Required points is required"),
  benefits: yup.array(benefitSchema).required(),
});

export type TierFormValues = yup.InferType<typeof tierFormSchema>;

const EMPTY_VALUES: TierFormValues = {
  name: "",
  description: "",
  level: 1,
  required_points: 0,
  benefits: [],
};

interface TierFormModalProps {
  open: boolean;
  /** Pass the tier values to edit; omit (undefined) to create a new tier. */
  initialValues?: TierFormValues;
  onSubmit: (values: TierFormValues) => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

interface FieldProps {
  id: keyof TierFormValues;
  label: string;
  error?: string;
  children: React.ReactNode;
}

const FREQUENCY_NONE = "none";
const FREQUENCY_LABELS: Record<string, string> = {
  [FREQUENCY_NONE]: "No limit",
  monthly: "Monthly",
  yearly: "Yearly",
  once: "Once",
};

const Field = ({ id, label, error, children }: FieldProps) => (
  <div className="grid gap-1.5">
    <label htmlFor={id} className="text-sm font-medium text-[#374151]">
      {label}
      <span aria-hidden="true" className="ml-0.5 text-[#DC2626]">
        *
      </span>
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="text-xs text-[#B91C1C]">
        {error}
      </p>
    )}
  </div>
);

const inputClass = (hasError: boolean) =>
  cn(
    "h-11 rounded-lg border-[#D1D5DB] text-sm text-[#1A1A1A]",
    hasError && "border-[#DC2626] focus-visible:ring-[#DC2626]/20",
  );

const textareaClass = (hasError: boolean) =>
  cn(
    "min-h-24 w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2",
    hasError
      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
      : "border-[#D1D5DB] focus:border-[#1A1A1A] focus:ring-[#d6c3a5]/50",
  );

const TierFormModal = ({
  open,
  initialValues,
  onSubmit,
  onOpenChange,
}: TierFormModalProps) => {
  const isEdit = Boolean(initialValues);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TierFormValues>({
    resolver: yupResolver(tierFormSchema),
    mode: "onTouched",
    defaultValues: initialValues ?? EMPTY_VALUES,
  });

  const {
    fields: benefitFields,
    append: addBenefit,
    remove: removeBenefit,
  } = useFieldArray({ control, name: "benefits" });

  useEffect(() => {
    if (open) reset(initialValues ?? EMPTY_VALUES);
  }, [open, initialValues, reset]);

  const submit = async (values: TierFormValues) => {
    await onSubmit(values);
    onOpenChange(false);
  };

  const Icon = isEdit ? PencilLine : Layers;

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <form onSubmit={handleSubmit(submit)} noValidate>
          <DialogHeader className="flex-row items-start gap-3 p-6 pb-4 pr-12">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d6c3a5]/30 text-[#5C4A2A]">
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="grid gap-1">
              <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
                {isEdit ? "Edit Tier" : "New Tier"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update this tier's details and point threshold."
                  : "Define a new membership tier and its point threshold."}
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-4 px-6 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Tier name" error={errors.name?.message}>
                <BaseInput
                  id="name"
                  placeholder="Gold"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={inputClass(!!errors.name)}
                  {...register("name")}
                />
              </Field>
              <Field id="level" label="Level" error={errors.level?.message}>
                <BaseInput
                  id="level"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  placeholder="1"
                  aria-invalid={!!errors.level}
                  aria-describedby={errors.level ? "level-error" : undefined}
                  className={inputClass(!!errors.level)}
                  {...register("level")}
                />
              </Field>
            </div>

            <Field
              id="description"
              label="Description"
              error={errors.description?.message}
            >
              <textarea
                id="description"
                rows={3}
                placeholder="Describe the perks and benefits of this tier"
                aria-invalid={!!errors.description}
                aria-describedby={
                  errors.description ? "description-error" : undefined
                }
                className={textareaClass(!!errors.description)}
                {...register("description")}
              />
            </Field>

            <Field
              id="required_points"
              label="Required points"
              error={errors.required_points?.message}
            >
              <BaseInput
                id="required_points"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                placeholder="1000"
                aria-invalid={!!errors.required_points}
                aria-describedby={
                  errors.required_points ? "required_points-error" : undefined
                }
                className={inputClass(!!errors.required_points)}
                {...register("required_points")}
              />
            </Field>

            <fieldset className="grid gap-3">
              <legend className="text-sm font-medium text-[#374151]">
                Benefits
                <span className="ml-1.5 text-xs font-normal text-[#6B7280]">
                  Shown to members on their profile
                </span>
              </legend>

              {benefitFields.length === 0 && (
                <p className="rounded-lg border border-dashed border-[#D1D5DB] px-3 py-3 text-sm text-[#6B7280]">
                  No benefits yet.
                </p>
              )}

              {benefitFields.map((field, index) => {
                const rowErrors = errors.benefits?.[index];
                return (
                  <div
                    key={field.id}
                    className="grid gap-2 rounded-lg border border-[#E5E7EB] p-3"
                  >
                    <div className="flex items-start gap-2">
                      <div className="grid flex-1 gap-1">
                        <BaseInput
                          aria-label={`Benefit ${index + 1} text`}
                          placeholder="e.g. 5% off selected service"
                          aria-invalid={!!rowErrors?.label}
                          className={inputClass(!!rowErrors?.label)}
                          {...register(`benefits.${index}.label`)}
                        />
                        {rowErrors?.label && (
                          <p className="text-xs text-[#B91C1C]">{rowErrors.label.message}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove benefit ${index + 1}`}
                        onClick={() => removeBenefit(index)}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6c3a5]"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className="grid gap-1">
                        <BaseInput
                          type="number"
                          inputMode="numeric"
                          min={0}
                          aria-label={`Benefit ${index + 1} amount in rupiah`}
                          placeholder="Amount (Rp)"
                          aria-invalid={!!rowErrors?.amount_idr}
                          className={inputClass(!!rowErrors?.amount_idr)}
                          {...register(`benefits.${index}.amount_idr`)}
                        />
                        {rowErrors?.amount_idr && (
                          <p className="text-xs text-[#B91C1C]">{rowErrors.amount_idr.message}</p>
                        )}
                      </div>
                      <div className="grid gap-1">
                        <BaseInput
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          aria-label={`Benefit ${index + 1} discount percent`}
                          placeholder="Discount (%)"
                          aria-invalid={!!rowErrors?.discount_percent}
                          className={inputClass(!!rowErrors?.discount_percent)}
                          {...register(`benefits.${index}.discount_percent`)}
                        />
                        {rowErrors?.discount_percent && (
                          <p className="text-xs text-[#B91C1C]">
                            {rowErrors.discount_percent.message}
                          </p>
                        )}
                      </div>
                      <Controller
                        control={control}
                        name={`benefits.${index}.frequency`}
                        render={({ field: frequencyField }) => (
                          <BaseSelect
                            value={frequencyField.value || FREQUENCY_NONE}
                            onValueChange={(value) =>
                              frequencyField.onChange(value === FREQUENCY_NONE ? undefined : value)
                            }
                          >
                            <BaseSelectTrigger
                              aria-label={`Benefit ${index + 1} frequency`}
                              className="h-11 w-full rounded-lg border-[#D1D5DB] text-sm text-[#1A1A1A] data-[size=default]:h-11"
                            >
                              <BaseSelectValue>
                                {(value) => FREQUENCY_LABELS[value as string] ?? FREQUENCY_LABELS[FREQUENCY_NONE]}
                              </BaseSelectValue>
                            </BaseSelectTrigger>
                            <BaseSelectContent>
                              {[FREQUENCY_NONE, ...BENEFIT_FREQUENCIES].map((value) => (
                                <BaseSelectItem key={value} value={value}>
                                  {FREQUENCY_LABELS[value]}
                                </BaseSelectItem>
                              ))}
                            </BaseSelectContent>
                          </BaseSelect>
                        )}
                      />
                    </div>
                  </div>
                );
              })}

              <BaseButton
                type="button"
                variant="outline"
                className="h-10 w-fit gap-1.5 px-4"
                onClick={() => addBenefit({ label: "" })}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Add benefit
              </BaseButton>
            </fieldset>
          </div>

          <DialogFooter className="mx-0 mb-0 mt-2 gap-2 rounded-b-xl px-6 py-4 sm:gap-2">
            <BaseButton
              type="button"
              variant="outline"
              className="h-10 px-5"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </BaseButton>
            <BaseButton
              type="submit"
              className="h-10 min-w-32 px-5"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 motion-safe:animate-spin"
                  />
                  Saving…
                </>
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create tier"
              )}
            </BaseButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TierFormModal;
