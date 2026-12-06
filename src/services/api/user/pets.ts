"use server";

import { IGlobalResponseDto } from "@/src/interfaces/global/pagination/response";
import {
  IGetPetMedicalRecordsQuery,
  IPetMedicalRecord,
  IPetVaccine,
  IUserPet,
} from "@/src/interfaces/user/pets";
import { api } from "../../satellite";
import { handleAxiosError } from "@/src/utils/common/axios";

// Pets of the logged-in customer, with totals but without their records
export const apiGetUserPets = async () => {
  try {
    const response = await api.get<IGlobalResponseDto<IUserPet[]>>("/user/pets");

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

export const apiGetPetMedicalRecords = async (
  petId: string,
  query: IGetPetMedicalRecordsQuery,
) => {
  try {
    const response = await api.get<IGlobalResponseDto<IPetMedicalRecord[]>>(
      `/user/pets/${encodeURIComponent(petId)}/medical-records`,
      { params: query },
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};

export const apiGetPetVaccines = async (petId: string) => {
  try {
    const response = await api.get<IGlobalResponseDto<IPetVaccine[]>>(
      `/user/pets/${encodeURIComponent(petId)}/vaccines`,
    );

    return response.data;
  } catch (error) {
    console.log(error);
    return handleAxiosError(error);
  }
};
