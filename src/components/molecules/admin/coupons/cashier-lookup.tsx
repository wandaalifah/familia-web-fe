"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Search, TicketCheck } from "lucide-react";
import { BaseButton } from "@/src/components/atoms/button";
import { BaseInput } from "@/src/components/atoms/input";
import { IRedemption } from "@/src/interfaces/admin/coupons/list";
import { useRedemptionByCodeQuery } from "@/src/services/query/admin/coupons/list";
import { cn } from "@/lib/utils";

interface CashierLookupProps {
  onMarkUsed: (redemption: IRedemption) => void;
}

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// At the cashier: type the code the customer shows, check the coupon and mark it as used
const CashierLookup = ({ onMarkUsed }: CashierLookupProps) => {
  const [input, setInput] = useState("");
  const [submittedCode, setSubmittedCode] = useState("");
  const { data, isFetching, isError, error } = useRedemptionByCodeQuery(submittedCode);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedCode(input.trim().toUpperCase());
  };

  const canMarkUsed = data?.status === "ACTIVE" && Boolean(data.code);

  return (
    <section
      aria-label="Cashier coupon lookup"
      className="grid gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <TicketCheck aria-hidden="true" className="h-5 w-5 text-[#5C4A2A]" />
        <h2 className="text-sm font-semibold text-[#1A1A1A]">Cashier: check a customer&apos;s coupon</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
          />
          <BaseInput
            aria-label="Coupon code"
            placeholder="Enter the coupon code, e.g. FVC-7KQ2-M9XA"
            autoComplete="off"
            spellCheck={false}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="h-11 rounded-lg border-[#D1D5DB] pl-10 font-mono text-sm uppercase tracking-wider placeholder:font-sans placeholder:normal-case placeholder:tracking-normal"
          />
        </div>
        <BaseButton type="submit" className="h-11 px-5" disabled={input.trim() === "" || isFetching}>
          {isFetching ? "Checking…" : "Check code"}
        </BaseButton>
      </form>

      {isError && (
        <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">
          {error.message}
        </p>
      )}

      {data && (
        <div className="grid gap-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="grid gap-1 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#1A1A1A]">{data.coupon.title}</span>
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  data.status === "ACTIVE"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-[#E5E7EB] text-[#4B5563]",
                )}
              >
                {data.status === "ACTIVE" ? "Active" : "Already used"}
              </span>
            </div>
            <span className="text-[#374151]">
              {data.users.first_name} {data.users.last_name} · {data.users.phone}
            </span>
            <span className="text-xs text-[#6B7280]">
              Redeemed {dateTimeFormatter.format(new Date(data.created_at))}
              {data.used_at && ` · Used ${dateTimeFormatter.format(new Date(data.used_at))}`}
            </span>
          </div>

          {canMarkUsed && (
            <BaseButton type="button" className="h-10 gap-2 px-4" onClick={() => onMarkUsed(data)}>
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              Mark as used
            </BaseButton>
          )}
        </div>
      )}
    </section>
  );
};

export default CashierLookup;
