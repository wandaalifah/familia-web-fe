"use client";

import { CheckCircle2 } from "lucide-react";
import { IRedemption } from "@/src/interfaces/admin/coupons/list";
import { ColumnDef } from "@tanstack/react-table";
import { BaseButton } from "@/src/components/atoms/button";
import { cn } from "@/lib/utils";

interface Props {
  /** Opens the confirmation to mark the voucher as used at the cashier. */
  onMarkUsed: (redemption: IRedemption) => void;
}

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

// Date over time keeps the column narrow, so the cashier action stays on screen
const DateTimeCell = ({ value }: { value: string }) => (
  <div className="leading-tight">
    <span className="block">{dayFormatter.format(new Date(value))}</span>
    <span className="block text-xs">{timeFormatter.format(new Date(value))}</span>
  </div>
);

export const getColumnsRedemptionHistory = ({
  onMarkUsed,
}: Props): ColumnDef<IRedemption>[] => [
  {
    id: "created_at",
    accessorKey: "created_at",
    size: 130,
    header: "Redeemed",
    cell({ row }) {
      return (
        <div className="tabular-nums text-[#6B7280]">
          <DateTimeCell value={row.original.created_at} />
        </div>
      );
    },
  },
  {
    id: "customer",
    size: 160,
    header: "Customer",
    cell({ row }) {
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-[#1A1A1A]">
            {row.original.users.first_name} {row.original.users.last_name}
          </span>
          <span className="text-xs text-[#6B7280]">
            {row.original.users.phone}
          </span>
        </div>
      );
    },
  },
  {
    id: "coupon_title",
    accessorKey: "coupon.title",
    size: 190,
    header: "Coupon",
    cell({ row }) {
      return (
        <div className="leading-tight">
          <span title={row.original.coupon.title} className="block truncate text-[#1A1A1A]">
            {row.original.coupon.title}
          </span>
          <span className="block text-xs tabular-nums text-rose-700">
            -{row.original.points_spent.toLocaleString()} pts
          </span>
        </div>
      );
    },
  },
  {
    id: "code",
    accessorKey: "code",
    size: 150,
    header: "Code",
    cell({ row }) {
      return row.original.code ? (
        <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-[#1A1A1A]">
          {row.original.code}
        </span>
      ) : (
        <span title="Redeemed before vouchers existed" className="text-[#9CA3AF]">
          -
        </span>
      );
    },
  },
  {
    id: "status",
    accessorKey: "status",
    size: 130,
    header: "Status",
    cell({ row }) {
      const { status, used_at } = row.original;
      return (
        <div className="flex flex-col gap-0.5">
          <span
            className={cn(
              "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
              status === "ACTIVE"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-[#F3F4F6] text-[#4B5563]",
            )}
          >
            {status === "ACTIVE" ? "Active" : "Used"}
          </span>
          {used_at && (
            <span className="text-[11px] text-[#6B7280]">
              {dayFormatter.format(new Date(used_at))}
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: "action",
    size: 170,
    header: () => <span className="sr-only">Action</span>,
    cell({ row }) {
      const { status, code } = row.original;
      // Only a voucher that has a code and was not used yet can be used at the cashier
      if (status !== "ACTIVE" || !code) return null;
      return (
        <BaseButton
          variant="outline"
          aria-label={`Mark coupon ${code} as used`}
          className="h-9 cursor-pointer gap-1.5 px-3 text-xs"
          onClick={() => onMarkUsed(row.original)}
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          Mark as used
        </BaseButton>
      );
    },
  },
];
