"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  apiGetPetMedicalRecords,
  apiGetPetVaccines,
  apiGetUserPets,
} from "../../api/user/pets";
import { IGetPetMedicalRecordsQuery } from "@/src/interfaces/user/pets";
import { isApiError } from "@/src/utils/common/server-action";

export const USER_PETS_KEY = "user-pets";
export const USER_PET_RECORDS_KEY = "user-pet-medical-records";
export const USER_PET_VACCINES_KEY = "user-pet-vaccines";

export const useUserPetsQuery = () => {
  return useQuery({
    queryKey: [USER_PETS_KEY],
    queryFn: async () => {
      const response = await apiGetUserPets();

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};

// Loaded per pet and per page, only while its detail is open
export const usePetMedicalRecordsQuery = (
  petId: string | undefined,
  query: IGetPetMedicalRecordsQuery,
) => {
  return useQuery({
    queryKey: [USER_PET_RECORDS_KEY, petId, query],
    enabled: Boolean(petId),
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await apiGetPetMedicalRecords(petId as string, query);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return { items: response.data, pagination: response.pagination ?? null };
    },
  });
};

export const usePetVaccinesQuery = (petId: string | undefined, enabled: boolean) => {
  return useQuery({
    queryKey: [USER_PET_VACCINES_KEY, petId],
    enabled: Boolean(petId) && enabled,
    queryFn: async () => {
      const response = await apiGetPetVaccines(petId as string);

      if (isApiError(response)) {
        throw new Error(response.error?.message);
      }

      return response.data;
    },
  });
};
