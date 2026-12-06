"use client";

import { IPetVaccine, VaccineStatus } from "@/src/interfaces/user/pets";
import { formatShortDate } from "@/src/utils/common/date";

const STATUS_STYLE: Record<VaccineStatus, { label: string; className: string }> = {
  COMPLETED: { label: "Selesai", className: "bg-emerald-50 text-emerald-700" },
  UPCOMING: { label: "Jadwal Mendatang", className: "bg-amber-50 text-amber-800" },
  OVERDUE: { label: "Terlambat", className: "bg-rose-50 text-rose-700" },
};

const PetVaccineCard = ({ vaccine }: { vaccine: IPetVaccine }) => {
  const status = STATUS_STYLE[vaccine.status];

  return (
    <div className="p-4 rounded-2xl border border-stone-200 bg-[#FAF8F5] space-y-2 text-xs">
      <div className="flex items-center justify-between gap-3">
        <h5 className="font-extrabold text-slate-900">
          {vaccine.vaccine_name ?? "Vaksin"}
          {vaccine.dose_number ? ` · Dosis ${vaccine.dose_number}` : ""}
        </h5>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${status.className}`}>
          {status.label}
        </span>
      </div>
      <p className="text-slate-500 text-[11px]">
        Diberikan: {formatShortDate(vaccine.administered_at)}
        {vaccine.next_due_date && (
          <>
            {" "}
            • Jadwal Berikutnya:{" "}
            <strong className="text-[#B88E39]">{formatShortDate(vaccine.next_due_date)}</strong>
          </>
        )}
      </p>
      {vaccine.doctor_name && (
        <p className="text-slate-500 text-[11px]">Dokter: {vaccine.doctor_name}</p>
      )}
    </div>
  );
};

export default PetVaccineCard;
