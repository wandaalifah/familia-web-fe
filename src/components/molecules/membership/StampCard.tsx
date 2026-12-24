"use client";

import { useState } from "react";
import { CalendarClock, Check, Gift, Lock, Scissors, Sparkles } from "lucide-react";
import type { IStampProgress } from "@/src/interfaces/user/grooming-stamps";
import { formatShortDate } from "@/src/utils/common/date";
import {
  buildStampSlots,
  getStampCardState,
  lastValidDay,
  type StampCardState,
} from "@/src/utils/member/stamps";
import { MiniBarcode } from "./StampCardArtwork";
import StampSlotTile from "./StampSlotTile";
import StampVoucherDialog from "./StampVoucherDialog";

// Matches the member page background, so the ticket notches read as cut-outs
const PAGE_BG = "bg-[#FAF8F5]";
const NOTCH = `absolute z-10 h-7 w-7 rounded-full border border-[#E8E2D5] ${PAGE_BG}`;

interface StampCardProps {
  progress: IStampProgress;
}

const counterLabel = (state: StampCardState, remaining: number): string => {
  if (state !== "in-progress") return "Lengkap!";
  return `Sisa ${remaining}`;
};

// Perforated tear line between the stamps and the reward stub: horizontal on narrow
// screens, vertical beside the stub from the large breakpoint up
const TearLine = () => (
  <div aria-hidden="true" className="relative shrink-0">
    <div className="relative flex h-7 w-full items-center lg:hidden">
      <span className={`${NOTCH} -left-3.5 top-1/2 -translate-y-1/2`} />
      <div className="mx-5 w-full border-t-2 border-dashed border-[#E6DFCE]" />
      <span className={`${NOTCH} -right-3.5 top-1/2 -translate-y-1/2`} />
    </div>
    <div className="relative hidden h-full w-0 lg:block">
      <span className={`${NOTCH} -top-3.5 left-1/2 -translate-x-1/2`} />
      <div className="absolute inset-y-[18px] z-10 border-l-2 border-dashed border-[#E6DFCE]" />
      <span className={`${NOTCH} -bottom-3.5 left-1/2 -translate-x-1/2`} />
    </div>
  </div>
);

const StampCard = ({ progress }: StampCardProps) => {
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [voucherExpiresAt, setVoucherExpiresAt] = useState<string | null>(null);
  const carriedOver = progress.unused_rewards.find((item) => item.code);
  const state = getStampCardState(progress);
  const slots = buildStampSlots(progress);
  const reward = progress.reward;
  const isComplete = state !== "in-progress";
  const progressPct = Math.min((progress.count / progress.target) * 100, 100);

  return (
    <section
      aria-labelledby="stamp-card-title"
      className="relative flex flex-col overflow-hidden rounded-[26px] border border-[#E8E2D5] bg-white shadow-[0_10px_30px_-12px_rgba(154,107,22,0.14),0_2px_6px_-2px_rgba(28,25,23,0.04)] lg:flex-row"
    >
      <div className="min-w-0 flex-1 p-5 sm:p-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F3E1A8] bg-[#FFFBEB] px-2.5 py-1 text-[#9A6B16]">
              <Sparkles aria-hidden="true" className="h-3 w-3 shrink-0" />
              <span className="text-[10.5px] font-bold uppercase tracking-[0.12em]">
                Familia Vet &amp; Care • Grooming Pass
              </span>
            </div>
            <h3
              id="stamp-card-title"
              className="pt-0.5 text-xl font-extrabold leading-snug tracking-tight text-[#1C1917] sm:text-2xl"
            >
              Kartu Stamp Grooming
            </h3>
            <p className="max-w-lg text-sm leading-relaxed text-[#57534E]">
              Kumpulkan {progress.target} stamp grooming dan dapatkan 1× grooming gratis.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 self-start">
            <div className="flex items-baseline gap-1 rounded-2xl border border-[#F0DC9E] bg-[#FFFDF4] px-3.5 py-1.5">
              <span className="text-2xl font-extrabold leading-none tabular-nums text-[#9A6B16]">
                {progress.count}
              </span>
              <span className="text-xs font-bold leading-none text-[#8A6414]">/ {progress.target}</span>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${
                isComplete
                  ? "bg-[#B4831F] text-white"
                  : "border border-[#E8E2D5] bg-[#FAF8F3] text-[#57534E]"
              }`}
            >
              {counterLabel(state, progress.remaining)}
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Progres stamp"
          aria-valuemin={0}
          aria-valuemax={progress.target}
          aria-valuenow={progress.count}
          className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[#F1ECE1]"
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPct}%`,
              background: "linear-gradient(90deg, #E8B84B 0%, #D99E26 55%, #B4831F 100%)",
            }}
          />
        </div>

        <ol
          aria-label={`${progress.count} dari ${progress.target} stamp terkumpul`}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
        >
          {slots.map((slot) => (
            <StampSlotTile key={slot.index} slot={slot} />
          ))}
        </ol>

        {carriedOver?.code && (
          <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-[#F0DC9E] bg-[#FFFDF4] p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-[13px]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#8A6414]">
              <Gift aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              Kamu masih punya 1× grooming gratis dari tahun keanggotaan ke-{carriedOver.cycle}
              {carriedOver.expires_at ? `, tukarkan sebelum ${formatShortDate(carriedOver.expires_at)}` : ""}.
            </p>
            <button
              type="button"
              onClick={() => {
                setVoucherCode(carriedOver.code);
                setVoucherExpiresAt(carriedOver.expires_at);
                setVoucherOpen(true);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#B4831F] px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-[#9A6B16] active:scale-[0.98]"
            >
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              Lihat Voucher
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 border-t border-[#F1ECE1] pt-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-[13px]">
          <p className="text-[#57534E]">
            {state === "reward-ready" && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A6414]">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                Selamat! Semua stamp lengkap, voucher siap dipakai.
              </span>
            )}
            {state === "reward-used" &&
              `Gratis 1× grooming sudah dipakai${
                reward?.used_at ? ` pada ${formatShortDate(reward.used_at)}` : ""
              }. Kartu baru dimulai ${
                progress.window ? formatShortDate(progress.window.end) : "di tahun keanggotaan berikutnya"
              }.`}
            {state === "reward-expired" &&
              `Voucher grooming gratis kedaluwarsa pada ${formatShortDate(reward?.expires_at)} karena tidak ditukarkan. Kartu baru dimulai ${
                progress.window ? formatShortDate(progress.window.end) : "di tahun keanggotaan berikutnya"
              }.`}
            {state === "in-progress" && (
              <>
                Kurang <strong className="font-bold text-[#1C1917]">{progress.remaining} stamp lagi</strong>{" "}
                untuk membuka grooming gratis.
              </>
            )}
          </p>
          {state === "in-progress" && progress.window && (
            <div className="inline-flex shrink-0 items-center gap-1.5 text-[#57534E]">
              <CalendarClock aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              <span>
                Berlaku sampai{" "}
                <strong className="font-bold text-[#1C1917]">
                  {formatShortDate(lastValidDay(progress.window.end))}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      <TearLine />

      <div className="relative flex w-full shrink-0 flex-col items-center justify-between bg-[#FFFDF5] p-6 pt-5 text-center sm:p-7 lg:w-[270px]">
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#9A6B16]">
          Hadiah Kupon
        </span>

        <div className="my-4 flex flex-col items-center">
          <div
            aria-hidden="true"
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              state === "reward-ready"
                ? "border-2 border-[#FFFDF4] text-white shadow-[0_8px_20px_-4px_rgba(180,131,31,0.45)]"
                : "border border-[#E8B84B]/55 bg-[#FEF3C7] text-[#9A6B16]"
            }`}
            style={
              state === "reward-ready"
                ? { background: "linear-gradient(135deg, #E8B84B 0%, #B4831F 100%)" }
                : undefined
            }
          >
            {isComplete ? <Gift className="h-7 w-7" /> : <Scissors className="h-7 w-7" />}
          </div>
          <h4 className="mt-3.5 text-lg font-extrabold leading-snug text-[#1C1917]">
            1× Grooming Gratis
          </h4>
          <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-[#57534E]">
            {reward?.expires_at && state === "reward-ready"
              ? `Tukarkan sebelum ${formatShortDate(reward.expires_at)}`
              : "Tukarkan dalam 6 bulan setelah kupon didapat"}
          </p>
        </div>

        <div className="w-full space-y-3">
          {state === "reward-ready" && reward?.code && (
            <button
              type="button"
              onClick={() => {
                setVoucherCode(reward.code);
                setVoucherExpiresAt(reward.expires_at);
                setVoucherOpen(true);
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B4831F] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(154,107,22,0.55)] transition-all hover:bg-[#9A6B16] active:scale-[0.98]"
            >
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              Lihat Voucher
            </button>
          )}
          {state === "reward-used" && (
            <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#57534E]">
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              Sudah dipakai
            </div>
          )}
          {state === "reward-expired" && (
            <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#57534E]">
              <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              Kedaluwarsa
            </div>
          )}
          {state === "in-progress" && (
            <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#57534E]">
              <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[#9A6B16]" />
              Terkunci • {progress.remaining} lagi
            </div>
          )}

          <div className="pt-1.5 opacity-85">
            <MiniBarcode />
            {reward?.code && (
              <span className="mt-1 block text-[9.5px] font-bold tracking-[0.22em] text-[#8A6414]">
                {reward.code}
              </span>
            )}
          </div>
        </div>
      </div>

      {voucherCode && (
        <StampVoucherDialog
          open={voucherOpen}
          code={voucherCode}
          expiresAt={voucherExpiresAt}
          onOpenChange={setVoucherOpen}
        />
      )}
    </section>
  );
};

export default StampCard;
