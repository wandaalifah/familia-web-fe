import {
  Bell,
  CalendarClock,
  Cake,
  Hospital,
  Megaphone,
  Pill,
  Scissors,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from "lucide-react";
import { NotificationCategory } from "@/src/interfaces/user/notification";

export interface NotificationCategoryMeta {
  /** Customer-facing label (Indonesian). */
  memberLabel: string;
  /** Admin-facing label (English). */
  adminLabel: string;
  icon: LucideIcon;
  memberClassName: string;
  adminClassName: string;
}

export const NOTIFICATION_CATEGORIES: Record<
  NotificationCategory,
  NotificationCategoryMeta
> = {
  VACCINE_REMINDER: {
    memberLabel: "Jadwal Vaksin",
    adminLabel: "Vaccine Reminder",
    icon: Syringe,
    memberClassName: "bg-sky-100 text-sky-800",
    adminClassName: "bg-sky-50 text-sky-700",
  },
  PRE_VACCINE_DEWORMING: {
    memberLabel: "Obat Cacing & Kutu",
    adminLabel: "Pre-Vaccine Deworming",
    icon: Pill,
    memberClassName: "bg-amber-100 text-amber-900",
    adminClassName: "bg-amber-50 text-amber-800",
  },
  DEWORMING_ROUTINE: {
    memberLabel: "Obat Cacing Rutin",
    adminLabel: "Routine Deworming",
    icon: CalendarClock,
    memberClassName: "bg-emerald-100 text-emerald-800",
    adminClassName: "bg-emerald-50 text-emerald-700",
  },
  OUTPATIENT_CONTROL: {
    memberLabel: "Kontrol Rawat Jalan",
    adminLabel: "Outpatient Control",
    icon: Stethoscope,
    memberClassName: "bg-violet-100 text-violet-800",
    adminClassName: "bg-violet-50 text-violet-700",
  },
  POST_INPATIENT_CONTROL: {
    memberLabel: "Kontrol Pasca Rawat Inap",
    adminLabel: "Post-Inpatient Control",
    icon: Hospital,
    memberClassName: "bg-rose-100 text-rose-800",
    adminClassName: "bg-rose-50 text-rose-700",
  },
  GROOMING_REMINDER: {
    memberLabel: "Jadwal Grooming",
    adminLabel: "Grooming Reminder",
    icon: Scissors,
    memberClassName: "bg-teal-100 text-teal-800",
    adminClassName: "bg-teal-50 text-teal-700",
  },
  PET_BIRTHDAY: {
    memberLabel: "Ulang Tahun Anabul",
    adminLabel: "Pet Birthday",
    icon: Cake,
    memberClassName: "bg-pink-100 text-pink-800",
    adminClassName: "bg-pink-50 text-pink-700",
  },
  MANUAL: {
    memberLabel: "Informasi",
    adminLabel: "Manual",
    icon: Megaphone,
    memberClassName: "bg-stone-200 text-stone-800",
    adminClassName: "bg-stone-100 text-stone-700",
  },
};

const FALLBACK_CATEGORY: NotificationCategoryMeta = {
  memberLabel: "Notifikasi",
  adminLabel: "Other",
  icon: Bell,
  memberClassName: "bg-stone-200 text-stone-800",
  adminClassName: "bg-stone-100 text-stone-700",
};

/** Safe lookup: a category the FE doesn't know yet renders as a generic badge instead of crashing. */
export const getNotificationCategoryMeta = (
  category: string,
): NotificationCategoryMeta =>
  NOTIFICATION_CATEGORIES[category as NotificationCategory] ?? FALLBACK_CATEGORY;
