"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { BaseButton } from "@/src/components/atoms/button";
import { DataTable } from "../../global/table";
import NotificationTableFilter from "./filter";
import CreateNotificationModal from "./create-notification-modal";
import CancelBroadcastModal from "./cancel-broadcast-modal";
import {
  useCancelNotificationBroadcastMutation,
  useCreateNotificationMutation,
} from "@/src/services/mutation/admin/notifications/list";
import { getColumnsManageNotifications } from "./column";
import {
  SortableField,
  SortOrder,
} from "@/src/components/atoms/table/sortable-header";
import { useManageNotificationQueryStore } from "@/src/store/admin/notifications/query";
import { useAdminNotificationsQuery } from "@/src/services/query/admin/notifications/list";
import type {
  IAdminNotification,
  NotificationCategory,
  NotificationDeliveryStatus,
} from "@/src/interfaces/admin/notifications/list";

const DEFAULT_SORT_BY = "created_at";
const DEFAULT_SORT_ORDER = "desc";

const NotificationsTable = () => {
  const { notificationQuery, setNotificationQuery } =
    useManageNotificationQueryStore();

  const [createOpen, setCreateOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<IAdminNotification | null>(
    null,
  );
  const createMutation = useCreateNotificationMutation();
  const cancelMutation = useCancelNotificationBroadcastMutation();

  const { data, isLoading } = useAdminNotificationsQuery(notificationQuery);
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
      status:
        values.status && values.status !== "ALL"
          ? (values.status as NotificationDeliveryStatus)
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
      status: undefined,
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
    onCancelScheduled: setCancelTarget,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <BaseButton
          type="button"
          className="h-12 cursor-pointer px-5 shadow-sm"
          onClick={() => setCreateOpen(true)}
        >
          <div className="flex items-center gap-2">
            <Plus aria-hidden="true" className="h-4 w-4" />
            New Notification
          </div>
        </BaseButton>
        <NotificationTableFilter
          filterValues={{
            category: notificationQuery.category ?? "ALL",
            status: notificationQuery.status ?? "ALL",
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
        isLoading={isLoading}
      />

      <CreateNotificationModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={async (body) => {
          await createMutation.mutateAsync(body);
        }}
      />

      <CancelBroadcastModal
        open={cancelTarget !== null}
        title={cancelTarget?.title ?? ""}
        onOpenChange={(next) => {
          if (!next) setCancelTarget(null);
        }}
        onConfirm={async () => {
          if (!cancelTarget?.broadcast_id) return;
          await cancelMutation.mutateAsync(cancelTarget.broadcast_id);
        }}
      />
    </div>
  );
};

export default NotificationsTable;
