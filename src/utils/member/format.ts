import type { MedicalRecordType } from "@/src/interfaces/user/pets";
import type { PointTransactionType } from "@/src/interfaces/user/points";
import { describeBenefit, parseBenefits } from "@/src/utils/common/tier-benefits";

const JAKARTA_TIME_ZONE = "Asia/Jakarta";

export const MEDICAL_TYPE_LABELS: Record<MedicalRecordType, string> = {
  RAWAT_JALAN: "Rawat Jalan",
  RAWAT_INAP: "Rawat Inap",
  VACCINE: "Vaksinasi",
  DEWORMING: "Obat Cacing & Kutu",
  GROOMING: "Grooming",
};

export const POINT_TYPE_LABELS: Record<PointTransactionType, string> = {
  EARNED: "Poin Masuk",
  REDEEMED: "Penukaran",
  ADJUSTMENT: "Penyesuaian",
};

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: JAKARTA_TIME_ZONE,
});

export const formatDateTime = (value: Date | string): string =>
  `${dateTimeFormatter.format(new Date(value))} WIB`;

export const formatWeight = (kg: number | null | undefined): string =>
  kg === null || kg === undefined ? "-" : `${kg} kg`;

export const formatTemperature = (celsius: number | null | undefined): string =>
  celsius === null || celsius === undefined ? "-" : `${celsius} °C`;

/** "+120 Pts" for points earned, "-450 Pts" for points spent. */
export const formatPointsAmount = (amount: number): string =>
  `${amount > 0 ? "+" : ""}${amount.toLocaleString("id-ID")} Pts`;

/** Benefits come as free-form JSON; each one is shown as a single line of text. */
export const toBenefitList = (benefits: unknown): string[] =>
  parseBenefits(benefits).map(describeBenefit);
