"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  apiCreateMedicalRecord,
  apiCreateMedicalRecordBatch,
  apiDeleteMedicalRecord,
  apiUpdateMedicalRecord,
  ICreateMedicalRecordBody,
  IUpdateMedicalRecordBody,
} from "../../../api/admin/medical-records/list";
import {
  MEDICAL_RECORDS_KEY,
  UPCOMING_DUES_KEY,
} from "../../../query/admin/medical-records/list";
import { isApiError } from "@/src/utils/common/server-action";
import { readServerMessage } from "@/src/utils/common/api-error";
import {
  MedicalRecordBatchError,
  parseBatchRecordErrors,
} from "@/src/utils/medical/batch-errors";

const BATCH_RECORD_ERROR_MESSAGE =
  "Some records could not be saved. Check the forms marked below.";

// Creating/updating/deleting a record can change both the ledger list and the
// upcoming-dues schedule, so both query keys are invalidated together.
const useInvalidateMedicalRecords = () => {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [MEDICAL_RECORDS_KEY] }),
      queryClient.invalidateQueries({ queryKey: [UPCOMING_DUES_KEY] }),
    ]);
};

export const useCreateMedicalRecordMutation = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    meta: { successMessage: "Medical record created." },
    mutationFn: async (body: ICreateMedicalRecordBody) => {
      const response = await apiCreateMedicalRecord(body);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};

export const useCreateMedicalRecordBatchMutation = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    meta: {
      successMessage: (result: unknown[] | undefined) =>
        `${result?.length ?? 0} medical records created.`,
    },
    mutationFn: async (records: ICreateMedicalRecordBody[]) => {
      const response = await apiCreateMedicalRecordBatch(records);

      if (isApiError(response)) {
        const recordErrors = parseBatchRecordErrors(response.error?.data);
        if (recordErrors.length > 0) {
          // Nothing was saved (the server rolls back); the form marks the faulty records
          throw new MedicalRecordBatchError(BATCH_RECORD_ERROR_MESSAGE, recordErrors);
        }
        throw new Error(readServerMessage(response.error?.data, response.error?.message));
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};

export const useUpdateMedicalRecordMutation = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    meta: { successMessage: "Medical record updated." },
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: IUpdateMedicalRecordBody;
    }) => {
      const response = await apiUpdateMedicalRecord(id, body);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};

export const useDeleteMedicalRecordMutation = () => {
  const invalidate = useInvalidateMedicalRecords();

  return useMutation({
    meta: { successMessage: "Medical record deleted." },
    mutationFn: async (id: string) => {
      const response = await apiDeleteMedicalRecord(id);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
    onSuccess: invalidate,
  });
};
