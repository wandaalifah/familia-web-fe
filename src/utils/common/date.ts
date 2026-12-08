export const calculateAge = (birthdateStr: string): string => {
  const birth = new Date(birthdateStr);
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (months < 0) {
    years--;
    months += 12;
  }
  if (years === 0) return `${months} Bulan`;
  return `${years} Thn ${months > 0 ? `${months} Bln` : ""}`;
};

/**
 * Converts a `<input type="date">` value ("2026-03-01") into the ISO datetime
 * the API validates with `z.iso.datetime()` ("2026-03-01T00:00:00Z").
 * Returns undefined for empty input so optional fields are omitted.
 */
export const dateInputToIsoDatetime = (value?: string | null): string | undefined => {
  if (!value) return undefined;
  return `${value.slice(0, 10)}T00:00:00Z`;
};

/** Reverse of `dateInputToIsoDatetime`: ISO string/Date -> "YYYY-MM-DD" for a date input. */
export const isoToDateInput = (value?: Date | string | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

/** Formats an API date (ISO string/Date) like "15 Jan 2022" in Indonesian locale; "-" when missing. */
export const formatShortDate = (value?: Date | string | null): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
};

const RELATIVE_UNITS: { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
  { unit: "year", seconds: 31_536_000 },
  { unit: "month", seconds: 2_592_000 },
  { unit: "week", seconds: 604_800 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3_600 },
  { unit: "minute", seconds: 60 },
];

/** Relative time in Indonesian ("5 menit yang lalu"); "baru saja" under a minute; "-" when invalid. */
export const formatRelativeTime = (value?: Date | string | null): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const match = RELATIVE_UNITS.find((item) => absSeconds >= item.seconds);
  if (!match) return "baru saja";

  return new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" }).format(
    Math.trunc(diffSeconds / match.seconds),
    match.unit,
  );
};
