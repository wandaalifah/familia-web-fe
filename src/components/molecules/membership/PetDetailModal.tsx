"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { PawPrint, Stethoscope, Syringe } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { IUserPet } from "@/src/interfaces/user/pets";
import {
  usePetMedicalRecordsQuery,
  usePetVaccinesQuery,
} from "@/src/services/query/user/pets";
import PetMedicalRecordCard from "./PetMedicalRecordCard";
import PetVaccineCard from "./PetVaccineCard";
import PagerControls from "./PagerControls";

type PetDetailTab = "medical" | "vaccines";

const RECORDS_PAGE_SIZE = 5;

const TAB_BUTTON =
  "flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2";

const StatusText = ({ children, error = false }: { children: ReactNode; error?: boolean }) => (
  <p
    role={error ? "alert" : "status"}
    className={`p-4 rounded-2xl text-xs text-center ${
      error ? "bg-red-50 text-red-700" : "bg-stone-50 text-slate-500"
    }`}
  >
    {children}
  </p>
);

interface PetDetailContentProps {
  pet: IUserPet;
  initialTab: PetDetailTab;
  onClose: () => void;
}

// Records are fetched here, per page and only for the tab on screen
const PetDetailContent = ({ pet, initialTab, onClose }: PetDetailContentProps) => {
  const [activeTab, setActiveTab] = useState<PetDetailTab>(initialTab);
  const [page, setPage] = useState(1);

  const records = usePetMedicalRecordsQuery(
    activeTab === "medical" ? pet.id : undefined,
    { page, limit: RECORDS_PAGE_SIZE },
  );
  const vaccines = usePetVaccinesQuery(pet.id, activeTab === "vaccines");

  const tabClass = (tab: PetDetailTab) =>
    `${TAB_BUTTON} ${activeTab === tab ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"}`;
  const iconClass = (tab: PetDetailTab) =>
    `w-4 h-4 ${activeTab === tab ? "text-[#B88E39]" : "text-slate-400"}`;

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#B88E39] shrink-0 bg-stone-100 flex items-center justify-center">
            {pet.avatar ? (
              <Image
                src={pet.avatar}
                alt={pet.name}
                fill
                unoptimized
                className="object-cover"
                sizes="56px"
              />
            ) : (
              <PawPrint aria-hidden="true" className="w-6 h-6 text-stone-300" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <DialogTitle className="text-xl font-extrabold text-slate-900">
                {pet.name}
              </DialogTitle>
              {pet.species && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-[#8C6B28] text-[10px] font-bold border border-amber-200">
                  {pet.species}
                </span>
              )}
            </div>
            {pet.breed && <p className="text-xs text-slate-500 mt-0.5">Ras: {pet.breed}</p>}
          </div>
        </div>
      </DialogHeader>

      <div role="tablist" className="flex items-center gap-2 p-1.5 bg-stone-100 rounded-2xl">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "medical"}
          onClick={() => setActiveTab("medical")}
          className={tabClass("medical")}
        >
          <Stethoscope aria-hidden="true" className={iconClass("medical")} />
          <span>Riwayat Medis ({pet.records_count})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "vaccines"}
          onClick={() => setActiveTab("vaccines")}
          className={tabClass("vaccines")}
        >
          <Syringe aria-hidden="true" className={iconClass("vaccines")} />
          <span>Jadwal Vaksinasi ({pet.vaccines_count})</span>
        </button>
      </div>

      {activeTab === "medical" && (
        <div className="space-y-4">
          {records.isLoading && <StatusText>Memuat riwayat medis…</StatusText>}
          {records.isError && (
            <StatusText error>Gagal memuat riwayat medis. Silakan coba lagi.</StatusText>
          )}
          {records.data?.items.length === 0 && (
            <StatusText>Belum ada riwayat medis untuk {pet.name}.</StatusText>
          )}
          {records.data?.items.map((record) => (
            <PetMedicalRecordCard key={record.id} record={record} />
          ))}
          <PagerControls
            page={page}
            totalPages={records.data?.pagination?.total_page ?? 1}
            onPageChange={setPage}
          />
        </div>
      )}

      {activeTab === "vaccines" && (
        <div className="space-y-4">
          {vaccines.isLoading && <StatusText>Memuat jadwal vaksinasi…</StatusText>}
          {vaccines.isError && (
            <StatusText error>Gagal memuat jadwal vaksinasi. Silakan coba lagi.</StatusText>
          )}
          {vaccines.data?.length === 0 && (
            <StatusText>Belum ada catatan vaksinasi untuk {pet.name}.</StatusText>
          )}
          {vaccines.data?.map((vaccine) => (
            <PetVaccineCard key={vaccine.id} vaccine={vaccine} />
          ))}
        </div>
      )}

      <DialogFooter>
        <BaseButton type="button" variant="outline" className="rounded-full" onClick={onClose}>
          Tutup
        </BaseButton>
      </DialogFooter>
    </>
  );
};

interface PetDetailModalProps {
  pet: IUserPet | null;
  initialTab?: PetDetailTab;
  onOpenChange: (open: boolean) => void;
}

const PetDetailModal = ({
  pet,
  initialTab = "medical",
  onOpenChange,
}: PetDetailModalProps) => (
  <Dialog open={!!pet} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
      {/* Keyed so a different pet or tab always starts on its first page */}
      {pet && (
        <PetDetailContent
          key={`${pet.id}:${initialTab}`}
          pet={pet}
          initialTab={initialTab}
          onClose={() => onOpenChange(false)}
        />
      )}
    </DialogContent>
  </Dialog>
);

export default PetDetailModal;
