"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { IPetMedicalRecord } from "@/src/interfaces/user/pets";
import { formatShortDate } from "@/src/utils/common/date";
import GroomingReportDialog from "./GroomingReportDialog";
import {
  formatTemperature,
  formatWeight,
  MEDICAL_TYPE_LABELS,
} from "@/src/utils/member/format";

const Field = ({ label, value }: { label: string; value?: string | null }) =>
  value ? (
    <div>
      <span className="text-slate-400 block text-[10px] font-bold">{label}:</span>
      <p className="text-slate-700 font-semibold whitespace-pre-line">{value}</p>
    </div>
  ) : null;

const RecapCell = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border border-slate-100 bg-white p-2 shadow-2xs">
    <span className="block text-[10px] font-medium text-slate-400">{label}</span>
    <span className="font-semibold text-slate-700">{value}</span>
  </div>
);

// One hospitalization day: the daily observations as a small table
const InpatientRecap = ({ record }: { record: IPetMedicalRecord }) => (
  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs">
    <div className="mb-2.5 border-b border-slate-200/80 pb-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        Update Rawat Inap
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2">
      <RecapCell label="Berat Badan" value={formatWeight(record.weight)} />
      <RecapCell label="Suhu" value={formatTemperature(record.temperature)} />
      <RecapCell label="Makan" value={record.appetite ?? "-"} />
      <RecapCell label="Pup" value={record.defecation ?? "-"} />
      <RecapCell label="Pip" value={record.urination ?? "-"} />
      <RecapCell label="Muntah" value={record.vomiting ?? "-"} />
    </div>
    {record.notes && (
      <div className="mt-2.5 rounded-lg border border-slate-100 bg-white p-2 shadow-2xs">
        <span className="block text-[10px] font-medium text-slate-400">
          Catatan Dokter/Paramedis
        </span>
        <p className="mt-0.5 text-slate-600 leading-relaxed whitespace-pre-line">
          {record.notes}
        </p>
      </div>
    )}
  </div>
);

const PetMedicalRecordCard = ({ record }: { record: IPetMedicalRecord }) => {
  const [reportOpen, setReportOpen] = useState(false);
  const isInpatient = record.type === "RAWAT_INAP";
  const isStillAdmitted = isInpatient && !record.discharged_at;

  return (
    <div className="p-4 rounded-2xl border border-stone-200 bg-[#FAF8F5] space-y-3">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200/70 pb-2">
        <div>
          <h5 className="font-extrabold text-sm text-slate-900 mt-1">{record.title}</h5>
          <p className="text-[11px] text-slate-500">
            {formatShortDate(record.administered_at)}
          </p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-[11px] text-slate-500">{MEDICAL_TYPE_LABELS[record.type]}</p>
          {isStillAdmitted && (
            <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold">
              Sedang dirawat
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        {!isInpatient && (
          <>
            <Field label="Suhu Badan" value={record.temperature === null ? null : formatTemperature(record.temperature)} />
            <Field label="Berat Badan" value={record.weight === null ? null : formatWeight(record.weight)} />
            <Field label="Keluhan" value={record.complaint} />
          </>
        )}
        <Field label="Diagnosa" value={record.diagnosis} />
        <Field label="Tindakan Medis" value={record.treatment} />
        <Field label="Resep & Saran" value={record.prescription} />
        {!isInpatient && <Field label="Catatan" value={record.notes} />}
        <Field label="Dokter" value={record.doctor_name} />
        <Field
          label="Jadwal Kontrol"
          value={record.next_due_date ? formatShortDate(record.next_due_date) : null}
        />
        {isInpatient && record.discharged_at && (
          <Field label="Tanggal Pulang" value={formatShortDate(record.discharged_at)} />
        )}
        <Field label="Catatan Saat Pulang" value={record.discharge_notes} />
        {record.has_grooming_report && (
          <>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D9A8] bg-[#FFFDF4] px-3 py-1.5 text-[11px] font-bold text-[#8C6B28] transition-colors hover:bg-[#FEF3C7]"
            >
              <ClipboardList aria-hidden="true" className="h-3.5 w-3.5" />
              Lihat Rapot Grooming
            </button>
            <GroomingReportDialog
              medicalRecordId={record.id}
              open={reportOpen}
              onOpenChange={setReportOpen}
            />
          </>
        )}
      </div>

      {isInpatient && <InpatientRecap record={record} />}
    </div>
  );
};

export default PetMedicalRecordCard;
