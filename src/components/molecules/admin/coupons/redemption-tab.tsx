"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import debounce from "lodash/debounce";
import { BaseInput } from "@/src/components/atoms/input";
import { DataTable } from "../../global/table";
import TableFilter, { FilterConfig } from "../../global/table-filter";
import TableExport from "../../global/table-export";
import { exportData, dateStamp, ExportFormat } from "@/src/utils/export-data";
import { getColumnsRedemptionHistory } from "./column-redemption";
import CashierLookup from "./cashier-lookup";
import MarkUsedModal from "./mark-used-modal";
import { IRedemption, RedemptionStatus } from "@/src/interfaces/admin/coupons/list";
import { useUseRedemptionMutation } from "@/src/services/mutation/admin/coupons/list";
import { useManageRedemptionQueryStore } from "@/src/store/admin/coupons/query";
import { useRedemptionListQuery } from "@/src/services/query/admin/coupons/list";
import { useResetOnUnmount } from "@/src/utils/common/use-reset-on-unmount";

const REDEMPTION_FILTER_CONFIG: FilterConfig[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "All Status", value: "ALL" },
      { label: "Active", value: "ACTIVE" },
      { label: "Used", value: "USED" },
    ],
  },
  { key: "dateRange", label: "Redemption Date", type: "date-range" },
];

const RedemptionHistoryTab = () => {
  const resetRedemptionQuery = useManageRedemptionQueryStore((state) => state.resetRedemptionQuery);
  useResetOnUnmount(resetRedemptionQuery);
  const { redemptionQuery, setRedemptionQuery } = useManageRedemptionQueryStore();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<Record<string, string>>({});
  // The voucher the cashier is about to mark as used (from the lookup or from a table row)
  const [markTarget, setMarkTarget] = useState<IRedemption | null>(null);
  const useRedemption = useUseRedemptionMutation();

  const { data, isLoading, isPlaceholderData } = useRedemptionListQuery(redemptionQuery);
  const rows = useMemo(() => data?.items ?? [], [data]);

  const debouncedSearch = useMemo(() => debounce(setSearch, 500), []);

  // The redemptions endpoint has no text-search or date-range query param,
  // so both filters below are applied client-side over the loaded page.
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (query) {
        const customerName = `${row.users.first_name} ${row.users.last_name}`.toLowerCase();
        if (
          !customerName.includes(query) &&
          !row.coupon.title.toLowerCase().includes(query) &&
          !(row.code ?? "").toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      const time = new Date(row.created_at).getTime();
      if (dateFilter.startDate && time < new Date(dateFilter.startDate).getTime()) {
        return false;
      }
      if (
        dateFilter.endDate &&
        time > new Date(dateFilter.endDate).getTime() + 86_400_000 - 1
      ) {
        return false;
      }

      return true;
    });
  }, [rows, search, dateFilter]);

  const handleExport = (format: ExportFormat) => {
    exportData(
      filteredRows,
      [
        {
          header: "Redemption Date",
          accessor: (row) => new Date(row.created_at).toISOString(),
        },
        {
          header: "Customer Name",
          accessor: (row) => `${row.users.first_name} ${row.users.last_name}`,
        },
        { header: "Customer Phone", accessor: (row) => row.users.phone },
        { header: "Coupon Redeemed", accessor: (row) => row.coupon.title },
        { header: "Points Spent", accessor: (row) => row.points_spent },
        { header: "Code", accessor: (row) => row.code ?? "" },
        { header: "Status", accessor: (row) => row.status },
        { header: "Used At", accessor: (row) => row.used_at ?? "" },
      ],
      `vet-clinic-redemptions-${dateStamp()}`,
      format,
    );
  };

  const columns = useMemo(
    () => getColumnsRedemptionHistory({ onMarkUsed: setMarkTarget }),
    [],
  );

  const handleApplyFilter = (values: Record<string, string>) => {
    const { status, ...dates } = values;
    setDateFilter(dates);
    setRedemptionQuery({
      status: status && status !== "ALL" ? (status as RedemptionStatus) : undefined,
      page: 1,
    });
  };

  const handleResetFilter = () => {
    setDateFilter({});
    setRedemptionQuery({ status: undefined, page: 1 });
  };

  const handleConfirmMarkUsed = () => {
    if (!markTarget) return;
    // Success and failure toasts come from the mutation; either way the dialog closes
    useRedemption.mutate(markTarget.id, { onSettled: () => setMarkTarget(null) });
  };

  return (
    <div className="flex flex-col gap-4">
      <CashierLookup onMarkUsed={setMarkTarget} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xl">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
          />
          <BaseInput
            type="search"
            aria-label="Search redemption history"
            placeholder="Search by customer, coupon or code…"
            onChange={(e) => debouncedSearch(e.target.value)}
            className="h-12 rounded-lg border border-[#E5E7EB] bg-white pl-10 text-sm text-[#1A1A1A] shadow-sm placeholder:text-[#9CA3AF] focus-visible:border-[#1A1A1A] focus-visible:ring-[#d6c3a5]/50"
          />
        </div>
        <div className="flex shrink-0 justify-end gap-2.5">
          <TableFilter
            configs={REDEMPTION_FILTER_CONFIG}
            values={{ ...dateFilter, status: redemptionQuery.status ?? "ALL" }}
            onApply={handleApplyFilter}
            onReset={handleResetFilter}
          />
          <TableExport onExport={handleExport} />
        </div>
      </div>

      <DataTable
        containerClassName="max-h-[calc(100vh-320px)] overflow-y-auto"
        columns={columns}
        data={filteredRows}
        rowId="id"
        isLoading={isLoading || isPlaceholderData}
        pagination={data?.pagination ?? undefined}
        onPageChange={(page) => setRedemptionQuery({ page })}
      />

      <MarkUsedModal
        redemption={markTarget}
        isPending={useRedemption.isPending}
        onConfirm={handleConfirmMarkUsed}
        onOpenChange={(open) => {
          if (!open) setMarkTarget(null);
        }}
      />
    </div>
  );
};

export default RedemptionHistoryTab;
