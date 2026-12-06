"use client";

import { useState } from "react";
import { IUserPet } from "@/src/interfaces/user/pets";
import { useUserPetsQuery } from "@/src/services/query/user/pets";
import PetCard from "@/src/components/molecules/membership/PetCard";
import PetDetailModal from "@/src/components/molecules/membership/PetDetailModal";

const MembershipPetsSection = () => {
  const { data: pets = [], isLoading, isError } = useUserPetsQuery();
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [petModalTab, setPetModalTab] = useState<"medical" | "vaccines">("medical");

  // Looked up from the list so the open modal follows a refetch of that list
  const selectedPet = pets.find((pet) => pet.id === selectedPetId) ?? null;

  const handleOpenPetDetail = (
    pet: IUserPet,
    initialTab: "medical" | "vaccines" = "medical",
  ) => {
    setSelectedPetId(pet.id);
    setPetModalTab(initialTab);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900">Anabul Kesayangan Anda</h3>
        <p className="text-xs text-slate-500">
          Daftar hewan terdaftar beserta catatan diagnosa klinis medis dan jadwal vaksinasi.
        </p>
      </div>

      {isLoading && <p className="text-xs text-slate-500">Memuat data anabul…</p>}
      {isError && (
        <p role="alert" className="text-xs text-red-700">
          Gagal memuat data anabul. Silakan coba lagi.
        </p>
      )}
      {!isLoading && !isError && pets.length === 0 && (
        <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-slate-500">
          Belum ada anabul terdaftar. Untuk menambah anabul baru, silakan konfirmasi saat
          kunjungan ke klinik atau hubungi admin.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pets.map((pet) => (
          <PetCard key={pet.id} pet={pet} onOpenDetail={handleOpenPetDetail} />
        ))}
      </div>

      <PetDetailModal
        pet={selectedPet}
        initialTab={petModalTab}
        onOpenChange={(open) => {
          if (!open) setSelectedPetId(null);
        }}
      />
    </div>
  );
};

export default MembershipPetsSection;
