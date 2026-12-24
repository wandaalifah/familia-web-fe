"use client";

import { Gift, PawPrint } from "lucide-react";
import type { IStampProgress } from "@/src/interfaces/user/grooming-stamps";
import { formatShortDate } from "@/src/utils/common/date";
import {
  buildStampSlots,
  getStampCardState,
  lastValidDay,
} from "@/src/utils/member/stamps";

interface StampCardProps {
  progress: IStampProgress;
}

const StampCard = ({ progress }: StampCardProps) => {
  const state = getStampCardState(progress);
  const slots = buildStampSlots(progress);
  const reward = progress.reward;

  return (
    <section
      aria-labelledby="stamp-card-title"
      className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id="stamp-card-title" className="text-lg font-bold text-slate-900">
            Kartu Stamp Grooming
          </h3>
          <p className="text-xs text-slate-600">
            Kumpulkan {progress.target} stamp grooming di tahun pertama keanggotaan, dapatkan
            1x grooming gratis.
          </p>
        </div>
        <span className="shrink-0 text-sm font-extrabold text-[#B88E39]">
          {progress.count}/{progress.target}
        </span>
      </div>

      <ol
        aria-label={`${progress.count} dari ${progress.target} stamp terkumpul`}
        className="grid grid-cols-3 sm:grid-cols-6 gap-3"
      >
        {slots.map((slot) => (
          <li
            key={slot.index}
            className={`rounded-2xl p-3 flex flex-col items-center gap-1 text-center border ${
              slot.earnedAt
                ? "bg-amber-50 border-amber-300"
                : "bg-stone-50 border-dashed border-stone-300"
            }`}
          >
            <PawPrint
              aria-hidden="true"
              className={`w-6 h-6 ${slot.earnedAt ? "text-[#B88E39]" : "text-stone-300"}`}
            />
            <span className="text-[10px] font-bold text-slate-700">
              {slot.earnedAt ? formatShortDate(slot.earnedAt) : `Stamp ${slot.index + 1}`}
            </span>
          </li>
        ))}
      </ol>

      {state === "reward-ready" && reward && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3"
        >
          <Gift aria-hidden="true" className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-emerald-900">
              Selamat! Gratis 1x grooming siap dipakai.
            </p>
            <p className="text-xs text-emerald-800">Tunjukkan kode ini ke kasir:</p>
            <p className="text-base font-extrabold tracking-wider text-emerald-900">
              {reward.code}
            </p>
            <p className="text-[11px] text-emerald-800">Kode tidak memiliki masa kedaluwarsa.</p>
          </div>
        </div>
      )}

      {state === "reward-used" && reward && (
        <p className="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-xs text-slate-700">
          Gratis 1x grooming sudah dipakai
          {reward.used_at ? ` pada ${formatShortDate(reward.used_at)}` : ""}. Reward ini hanya
          berlaku sekali.
        </p>
      )}

      {state === "in-progress" && progress.window && (
        <p className="text-xs text-slate-700">
          Kurang <strong>{progress.remaining} stamp</strong> lagi. Stamp dihitung sampai{" "}
          <strong>{formatShortDate(lastValidDay(progress.window.end))}</strong>.
        </p>
      )}

      {state === "window-closed" && (
        <p className="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-xs text-slate-700">
          Periode stamp tahun pertama sudah berakhir dengan {progress.count} dari{" "}
          {progress.target} stamp, sehingga tidak ada reward grooming gratis.
        </p>
      )}
    </section>
  );
};

export default StampCard;
