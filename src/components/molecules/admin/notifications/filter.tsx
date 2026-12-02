"use client";

import { NOTIFICATION_CATEGORIES } from "@/src/utils/common/notification-category";
import TableFilter, { FilterConfig } from "../../global/table-filter";

interface Props {
  filterValues: Record<string, string>;
  onApplyFilter: (values: Record<string, string>) => void;
  onResetFilter: () => void;
}

const NOTIFICATION_FILTER_CONFIG: FilterConfig[] = [
  {
    key: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "All Categories", value: "ALL" },
      ...Object.entries(NOTIFICATION_CATEGORIES).map(([value, meta]) => ({
        label: meta.adminLabel,
        value,
      })),
    ],
  },
  {
    key: "status",
    label: "Delivery",
    type: "select",
    options: [
      { label: "All", value: "ALL" },
      { label: "Scheduled", value: "SCHEDULED" },
      { label: "Sent", value: "SENT" },
    ],
  },
  {
    key: "is_read",
    label: "Read Status",
    type: "select",
    options: [
      { label: "All Status", value: "ALL" },
      { label: "Read", value: "true" },
      { label: "Unread", value: "false" },
    ],
  },
  {
    key: "dateRange",
    label: "Sent Date",
    type: "date-range",
  },
];

const NotificationTableFilter = ({
  filterValues,
  onApplyFilter,
  onResetFilter,
}: Props) => {
  return (
    <div className="flex shrink-0 flex-wrap justify-end gap-2.5">
      <TableFilter
        configs={NOTIFICATION_FILTER_CONFIG}
        values={filterValues}
        onApply={onApplyFilter}
        onReset={onResetFilter}
      />
    </div>
  );
};

export default NotificationTableFilter;
