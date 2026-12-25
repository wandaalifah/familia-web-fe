"use client";

import { MessageCircle } from "lucide-react";
import type { IDueReminder } from "@/src/interfaces/admin/medical-records/list";
import { useUpcomingDuesQuery } from "@/src/services/query/admin/medical-records/list";

const DUE_WINDOW_DAYS = 14;

const formatShortDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });

const describeReminder = (reminder: IDueReminder) => {
  switch (reminder.status) {
    case "SENT":
      return {
        text: "Notifikasi sudah terkirim ke member",
        tone: "text-emerald-700",
      };
    case "SCHEDULED":
      return {
        text: `Notifikasi dikirim mulai ${reminder.notify_from ? formatShortDate(reminder.notify_from) : "-"}`,
        tone: "text-[#6B7280]",
      };
    case "MISSED":
      return {
        text: "Seharusnya sudah terkirim, tetapi belum ada notifikasi. Periksa cron harian di server",
        tone: "text-red-600",
      };
    default:
      return {
        text:
          reminder.reason === "STILL_ADMITTED"
            ? "Tidak ada notifikasi: pasien masih dirawat inap"
            : "Tidak ada notifikasi: sudah digantikan record yang lebih baru",
        tone: "text-[#6B7280]",
      };
  }
};

const buildWhatsAppLink = (phone: string, message: string) => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

const UpcomingDuesBanner = () => {
  const { data } = useUpcomingDuesQuery({
    page: 1,
    limit: 5,
    days: DUE_WINDOW_DAYS,
  });
  const upcoming = data ?? [];

  if (upcoming.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-900">
        {upcoming.length} upcoming due date{upcoming.length === 1 ? "" : "s"} in
        the next {DUE_WINDOW_DAYS} days
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {upcoming.map((row) => {
          const reminder = describeReminder(row.reminder);
          return (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm"
            >
              <span className="text-[#1A1A1A]">
                <strong className="font-medium">{row.pet.name}</strong> —{" "}
                {row.title} due {formatShortDate(row.next_due_date as Date)}{" "}
                <span className="text-[#6B7280]">
                  ({row.pet.users.first_name} {row.pet.users.last_name})
                </span>
                <span className={`mt-0.5 block text-xs ${reminder.tone}`}>
                  {reminder.text}
                </span>
              </span>
              <a
                href={buildWhatsAppLink(
                  row.pet.users.phone,
                  `Halo ${row.pet.users.first_name}, pengingat jadwal ${row.title} untuk ${row.pet.name} akan datang. Terima kasih! — Familia Vet & Care`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
                Remind via WhatsApp
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default UpcomingDuesBanner;
