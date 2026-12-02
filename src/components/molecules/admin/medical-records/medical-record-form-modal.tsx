"use client";

import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Loader2, Stethoscope } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import RecordFormSection from "./record-form-section";
import {
  getEmptyRecordValues,
  medicalRecordsFormSchema,
  type MedicalRecordFormValues,
  type MedicalRecordsFormValues,
} from "@/src/utils/medical/record-form";

export type { MedicalRecordFormValues };

interface MedicalRecordFormModalProps {
  open: boolean;
  initialValues?: MedicalRecordFormValues;
  /** Display-only patient info for edit mode, where the patient can't be changed. */
  selectedPet?: { label: string; species: string | null };
  onSubmit: (values: MedicalRecordFormValues) => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

const buildDefaultValues = (
  initialValues?: MedicalRecordFormValues,
): MedicalRecordsFormValues => ({
  records: [initialValues ?? getEmptyRecordValues()],
});

const MedicalRecordFormModal = ({
  open,
  initialValues,
  selectedPet,
  onSubmit,
  onOpenChange,
}: MedicalRecordFormModalProps) => {
  const isEdit = Boolean(initialValues);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MedicalRecordsFormValues>({
    resolver: yupResolver(medicalRecordsFormSchema),
    mode: "onTouched",
    defaultValues: buildDefaultValues(initialValues),
  });

  const { fields } = useFieldArray({ control, name: "records" });

  useEffect(() => {
    if (open) reset(buildDefaultValues(initialValues));
  }, [open, initialValues, reset]);

  const submit = async ({ records }: MedicalRecordsFormValues) => {
    // One record per submit for now; saving several records at once comes with the batch API.
    await onSubmit(records[0]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <form onSubmit={handleSubmit(submit)} noValidate>
          <DialogHeader className="flex-row items-start gap-3 p-6 pb-4 pr-12">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d6c3a5]/30 text-[#5C4A2A]">
              <Stethoscope aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="grid gap-1">
              <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
                {isEdit ? "Update Medical Record" : "New Medical Record"}
              </DialogTitle>
              <DialogDescription>
                Record clinical services, vaccinations, or hospitalization details.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-6 px-6 py-4">
            {fields.map((item, index) => (
              <RecordFormSection
                key={item.id}
                index={index}
                control={control}
                register={register}
                errors={errors.records?.[index]}
                isEdit={isEdit}
                selectedPet={selectedPet}
              />
            ))}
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
                  <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
                  Saving…
                </>
              ) : isEdit ? (
                "Update record"
              ) : (
                "Save record"
              )}
            </BaseButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MedicalRecordFormModal;
