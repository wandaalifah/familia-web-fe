"use client";

import { useEffect, useRef, useState } from "react";
import {
  useFieldArray,
  useForm,
  type FieldErrors,
  type FieldPath,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Loader2, Plus, Stethoscope } from "lucide-react";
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
  MedicalRecordBatchError,
  type BatchRecordError,
} from "@/src/utils/medical/batch-errors";
import {
  getEmptyRecordValues,
  MAX_RECORDS_PER_SUBMIT,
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
  /** Receives every record of the form; edit mode always sends exactly one. */
  onSubmit: (records: MedicalRecordFormValues[]) => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

// Fields a server error can be shown on; anything else is shown on the record as a whole
const RECORD_FIELDS = new Set<string>(Object.keys(getEmptyRecordValues()));

// Element id suffix (after `record-N-`) of each grooming report input, for focusing on errors
const GROOMING_FOCUS_IDS: Readonly<Record<string, string>> = {
  groomer_name: "groomer_name",
  grade: "grade",
  mood: "mood",
  nails_other: "nails_other",
  treatment_other: "treatment_other",
  recommended_interval_weeks: "interval",
};

const buildDefaultValues = (
  initialValues?: MedicalRecordFormValues,
): MedicalRecordsFormValues => ({
  records: [initialValues ?? getEmptyRecordValues()],
});

const getSubmitLabel = (isEdit: boolean, recordCount: number): string => {
  if (isEdit) return "Update record";
  return recordCount > 1 ? `Save ${recordCount} records` : "Save record";
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    setFocus,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MedicalRecordsFormValues>({
    resolver: yupResolver(medicalRecordsFormSchema),
    mode: "onTouched",
    // Own handling below: the first invalid field may sit in a collapsed section
    shouldFocusError: false,
    defaultValues: buildDefaultValues(initialValues),
  });

  const { fields, append, remove } = useFieldArray({ control, name: "records" });

  // Collapsed sections stay mounted (just hidden) so their values and pet search survive.
  // Keyed by field id, which changes on reset, so stale entries are harmless.
  const [collapsedIds, setCollapsedIds] = useState<ReadonlySet<string>>(new Set());
  // Problems the server reported for a whole record, keyed like collapsedIds
  const [serverErrors, setServerErrors] = useState<Readonly<Record<string, string>>>({});
  // Element id to scroll to and focus once the list has re-rendered (new section / after removal).
  const pendingFocusId = useRef<string | null>(null);

  useEffect(() => {
    if (open) reset(buildDefaultValues(initialValues));
  }, [open, initialValues, reset]);

  useEffect(() => {
    const id = pendingFocusId.current;
    if (id === null) return;
    pendingFocusId.current = null;

    const element = document.getElementById(id);
    element?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
    element?.focus();
  }, [fields.length]);

  const toggleCollapsed = (id: string) =>
    setCollapsedIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const addRecord = () => {
    pendingFocusId.current = `record-${fields.length}-petId`;
    append(getEmptyRecordValues());
  };

  // The removed section's controls vanish with it, so hand focus to the previous section
  const removeRecord = (index: number) => {
    pendingFocusId.current = `record-${Math.max(0, index - 1)}-toggle`;
    remove(index);
  };

  // Controller-based fields (the patient picker) have no ref for setFocus, so go by element id first
  const focusField = (index: number, field: string) => {
    const element = document.getElementById(`record-${index}-${field}`);
    if (element) {
      element.focus();
      return;
    }
    setFocus(`records.${index}.${field}` as FieldPath<MedicalRecordsFormValues>);
  };

  // A collapsed section must never hide its own error: open every section in `indexes`,
  // then bring the first one into view and focus its first invalid field.
  const revealSections = (indexes: number[], firstField?: string) => {
    if (indexes.length === 0) return;

    setCollapsedIds((current) => {
      const next = new Set(current);
      indexes.forEach((index) => next.delete(fields[index].id));
      return next;
    });

    const firstIndex = indexes[0];
    // Wait one frame so the section is expanded (visible) before focusing into it
    requestAnimationFrame(() => {
      document
        .querySelector(`[data-record-index="${firstIndex}"]`)
        ?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      // A record-level problem has no field: land on the section header so the reader starts there
      if (firstField) focusField(firstIndex, firstField);
      else document.getElementById(`record-${firstIndex}-toggle`)?.focus();
    });
  };

  const handleInvalid = (invalid: FieldErrors<MedicalRecordsFormValues>) => {
    const invalidIndexes = fields.flatMap((_, index) =>
      invalid.records?.[index] ? [index] : [],
    );
    const firstErrors = invalid.records?.[invalidIndexes[0]];
    const firstKey = Object.keys(firstErrors ?? {})[0];
    // The report's inputs have their own element ids; the `grooming` key itself has none
    const groomingKey = Object.keys(firstErrors?.grooming ?? {})[0];
    const firstField =
      firstKey === "grooming" ? (GROOMING_FOCUS_IDS[groomingKey] ?? "groomer_name") : firstKey;
    revealSections(invalidIndexes, firstField);
  };

  // The server rejected the whole batch: put each problem on the record (and field) it names
  const showServerErrors = (recordErrors: BatchRecordError[]) => {
    const recordMessages: Record<string, string> = {};
    const indexes = new Set<number>();

    recordErrors.forEach(({ index, field, message }) => {
      const item = fields[index];
      if (!item) return;
      indexes.add(index);

      if (field && RECORD_FIELDS.has(field)) {
        setError(`records.${index}.${field}` as FieldPath<MedicalRecordsFormValues>, {
          type: "server",
          message,
        });
        return;
      }
      const text = field ? `${field}: ${message}` : message;
      recordMessages[item.id] = recordMessages[item.id]
        ? `${recordMessages[item.id]} ${text}`
        : text;
    });

    setServerErrors(recordMessages);
    const sortedIndexes = [...indexes].sort((a, b) => a - b);
    // Focus a field of the first section that is brought into view
    const firstField = recordErrors.find(
      (error) =>
        error.index === sortedIndexes[0] && error.field && RECORD_FIELDS.has(error.field),
    )?.field;
    revealSections(sortedIndexes, firstField);
  };

  const submit = async ({ records }: MedicalRecordsFormValues) => {
    setServerErrors({});
    try {
      await onSubmit(records);
    } catch (error) {
      // The mutation already showed the toast; mark the records the server complained about
      if (error instanceof MedicalRecordBatchError) {
        showServerErrors(error.recordErrors);
        return;
      }
      throw error;
    }
    onOpenChange(false);
  };

  const recordCount = fields.length;
  const canAddRecord = !isEdit && recordCount < MAX_RECORDS_PER_SUBMIT;

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <form onSubmit={handleSubmit(submit, handleInvalid)} noValidate>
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
                {!isEdit && " Add more forms to save records for other pets in one go."}
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-4 px-6 py-4">
            {fields.map((item, index) => (
              <RecordFormSection
                key={item.id}
                index={index}
                control={control}
                register={register}
                setValue={setValue}
                hasStoredReport={isEdit && Boolean(initialValues?.grooming.enabled)}
                errors={errors.records?.[index]}
                isEdit={isEdit}
                selectedPet={selectedPet}
                showHeader={!isEdit}
                collapsed={collapsedIds.has(item.id)}
                onToggleCollapsed={() => toggleCollapsed(item.id)}
                onRemove={recordCount > 1 ? () => removeRecord(index) : undefined}
                serverError={serverErrors[item.id]}
              />
            ))}

            {!isEdit && (
              <BaseButton
                type="button"
                variant="outline"
                className="h-11 w-full border-dashed"
                disabled={!canAddRecord || isSubmitting}
                onClick={addRecord}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Add another form ({recordCount}/{MAX_RECORDS_PER_SUBMIT})
              </BaseButton>
            )}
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
              ) : (
                getSubmitLabel(isEdit, recordCount)
              )}
            </BaseButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MedicalRecordFormModal;
