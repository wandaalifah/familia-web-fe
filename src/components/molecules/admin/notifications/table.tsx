"use client";

import { DataTable } from "../../global/table";
import NotificationTableFilter from "./filter";
import { getColumnsManageNotifications } from "./column";
import {
  SortableField,
  SortOrder,
} from "@/src/components/atoms/table/sortable-header";
import { useManageNotificationQueryStore } from "@/src/store/admin/notifications/query";
import { useAdminNotificationsQuery } from "@/src/services/query/admin/notifications/list";
import type { NotificationCategory } from "@/src/interfaces/admin/notifications/list";
import { useResetOnUnmount } from "@/src/utils/common/use-reset-on-unmount";

const DEFAULT_SORT_BY = "created_at";
const DEFAULT_SORT_ORDER = "desc";

const NotificationsTable = () => {
  const resetNotificationQuery = useManageNotificationQueryStore((state) => state.resetNotificationQuery);
  useResetOnUnmount(resetNotificationQuery);
  const { notificationQuery, setNotificationQuery } =
    useManageNotificationQueryStore();

  const { data, isLoading, isPlaceholderData } = useAdminNotificationsQuery(notificationQuery);
  const rows = data?.items ?? [];
  const pagination = data?.pagination ?? undefined;

  const sortBy = (notificationQuery.sort_by ?? DEFAULT_SORT_BY) as SortableField;
  const sortOrder = (notificationQuery.sort_order ??
    DEFAULT_SORT_ORDER) as SortOrder;

  const handleSort = (field: SortableField, order: SortOrder) => {
    if (order === null) {
      setNotificationQuery({
        sort_by: DEFAULT_SORT_BY,
        sort_order: DEFAULT_SORT_ORDER,
        page: 1,
      });
      return;
    }
    setNotificationQuery({
      sort_by: field as "created_at" | "target_due_date",
      sort_order: order,
      page: 1,
    });
  };

  const handleApplyFilter = (values: Record<string, string>) => {
    setNotificationQuery({
      category:
        values.category && values.category !== "ALL"
          ? (values.category as NotificationCategory)
          : undefined,
      is_read:
        values.is_read && values.is_read !== "ALL"
          ? values.is_read === "true"
          : undefined,
      startDate: values.startDate || undefined,
      endDate: values.endDate || undefined,
      page: 1,
    });
  };

  const handleResetFilter = () => {
    setNotificationQuery({
      category: undefined,
      is_read: undefined,
      startDate: undefined,
      endDate: undefined,
      page: 1,
    });
  };

  const columns = getColumnsManageNotifications({
    sortBy,
    sortOrder,
    onSort: handleSort,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <NotificationTableFilter
          filterValues={{
            category: notificationQuery.category ?? "ALL",
            is_read:
              notificationQuery.is_read === undefined
                ? "ALL"
                : String(notificationQuery.is_read),
            startDate: notificationQuery.startDate ?? "",
            endDate: notificationQuery.endDate ?? "",
          }}
          onApplyFilter={handleApplyFilter}
          onResetFilter={handleResetFilter}
        />
      </div>
      <DataTable
        containerClassName="max-h-[calc(100vh-280px)] overflow-y-auto"
        columns={columns}
        data={rows}
        rowId="id"
        pagination={pagination}
        onPageChange={(page) => setNotificationQuery({ page })}
        isLoading={isLoading || isPlaceholderData}
      />
    </div>
  );
};

export default NotificationsTable;
