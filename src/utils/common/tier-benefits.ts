import type { ITierBenefit } from "@/src/interfaces/admin/tiers/list";

export const BENEFIT_FREQUENCIES = ["monthly", "yearly", "once"] as const;

const FREQUENCY_LABELS_ID: Record<string, string> = {
  monthly: "per bulan",
  yearly: "per tahun",
  once: "sekali pakai",
};

const rupiah = new Intl.NumberFormat("id-ID");

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toPositiveNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/**
 * Benefits are stored as free-form JSON. Reads the shape the API writes
 * (`{ code, label, ... }`) and also plain texts; anything without a text is skipped.
 */
export const parseBenefits = (raw: unknown): ITierBenefit[] => {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item): ITierBenefit[] => {
    if (typeof item === "string") {
      return item.trim() ? [{ label: item.trim() }] : [];
    }
    if (isPlainObject(item) && typeof item.label === "string" && item.label.trim()) {
      return [{ ...item, label: item.label.trim() }];
    }
    return [];
  });
};

/** One line for a member: the text, plus the amount and how often it can be used. */
export const describeBenefit = (benefit: ITierBenefit): string => {
  const details: string[] = [];

  const amount = toPositiveNumber(benefit.amount_idr);
  if (amount !== undefined) details.push(`Rp${rupiah.format(amount)}`);

  const percent = toPositiveNumber(benefit.discount_percent);
  // Many labels already say "5% off"; do not repeat it
  if (percent !== undefined && !benefit.label.includes(`${percent}%`)) {
    details.push(`diskon ${percent}%`);
  }

  if (benefit.frequency) {
    details.push(FREQUENCY_LABELS_ID[benefit.frequency] ?? benefit.frequency);
  }

  return details.length ? `${benefit.label} · ${details.join(", ")}` : benefit.label;
};

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/** Request body: drops empty optional fields and gives new benefits a code. */
export const toBenefitPayload = (items: readonly ITierBenefit[]): ITierBenefit[] =>
  items.map(({ code, label, amount_idr, discount_percent, frequency, ...rest }) => ({
    ...rest,
    code: code || slugify(label) || "benefit",
    label: label.trim(),
    ...(toPositiveNumber(amount_idr) !== undefined ? { amount_idr } : {}),
    ...(toPositiveNumber(discount_percent) !== undefined ? { discount_percent } : {}),
    ...(frequency ? { frequency } : {}),
  }));
