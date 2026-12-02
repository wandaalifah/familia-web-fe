"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CalendarClock, CheckCheck, Mail, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { IAdminNotification } from "@/src/interfaces/admin/notifications/list";
import { getNotificationCategoryMeta } from "@/src/utils/common/notification-category";
import {
  SortableField,
  SortableHeader,
  SortOrder,
} from "@/src/components/atoms/table/sortable-header";
import { formatShortDate } from "@/src/utils/common/date";

interface Props {
  sortBy: SortableField;
  sortOrder: SortOrder;
  onSort: (field: SortableField, order: SortOrder) => void;
  onCancelScheduled: (notification: IAdminNotification) => void;
}

/** A row is still scheduled while its send time is in the future (hidden from the customer). */
export const isScheduledNotification = (
  notification: Pick<IAdminNotification, "scheduled_at">,
): boolean =>
  !!notification.scheduled_at &&
  new Date(notification.scheduled_at).getTime() > Date.now();

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export const getColumnsManageNotifications = ({
  sortBy,
  sortOrder,
  onSort,
  onCancelScheduled,
}: Props): ColumnDef<IAdminNotification>[] => [
  {
    id: "category",
    accessorKey: "category",
    size: 210,
    header: () => (
      <SortableHeader label="Category" field="type" sortable={false} />
    ),
    cell({ row }) {
      const badge = getNotificationCategoryMeta(row.original.category);
      const Icon = badge.icon;
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
            badge.adminClassName,
          )}
        >
          <Icon aria-hidden="true" className="h-3 w-3" />
          {badge.adminLabel}
        </span>
      );
    },
  },
  {
    id: "title",
    accessorKey: "title",
    size: 260,
    header: () => <SortableHeader label="Title" field="title" sortable={false} />,
    cell({ row }) {
      return (
        <span
          title={row.original.title}
          className="block truncate font-medium text-[#1A1A1A]"
        >
          {row.original.title}
        </span>
      );
    },
  },
  {
    id: "message",
    accessorKey: "message",
    size: 340,
    header: () => (
      <SortableHeader label="Message" field="description" sortable={false} />
    ),
    cell({ row }) {
      return (
        <span
          title={row.original.message}
          className="block truncate text-[#6B7280]"
        >
          {row.original.message}
        </span>
      );
    },
  },
  {
    id: "pet",
    accessorKey: "pet.name",
    size: 170,
    header: () => <SortableHeader label="Pet" field="name" sortable={false} />,
    cell({ row }) {
      const pet = row.original.pet;
      if (!pet) return <span className="text-[#6B7280]">-</span>;
      const { name, species } = pet;
      return (
        <span className="block truncate">
          {name}
          {species && (
            <span className="font-normal text-[#6B7280]"> ({species})</span>
          )}
        </span>
      );
    },
  },
  {
    id: "owner",
    accessorKey: "users.first_name",
    size: 200,
    header: () => (
      <SortableHeader label="Owner" field="user_name" sortable={false} />
    ),
    cell({ row }) {
      const { first_name, last_name, phone } = row.original.users;
      return (
        <div className="leading-tight">
          <span className="block truncate">
            {first_name} {last_name}
          </span>
          <span className="block truncate text-xs text-[#6B7280]">{phone}</span>
        </div>
      );
    },
  },
  {
    id: "target_due_date",
    accessorKey: "target_due_date",
    size: 150,
    header: () => (
      <SortableHeader
        label="Due Date"
        field="target_due_date"
        currentSortField={sortBy}
        currentSortOrder={sortOrder}
        onSort={onSort}
      />
    ),
    cell({ row }) {
      return (
        <span className="tabular-nums text-[#1A1A1A]">
          {formatShortDate(row.original.target_due_date)}
        </span>
      );
    },
  },
  {
    id: "is_read",
    accessorKey: "is_read",
    size: 140,
    header: () => (
      <SortableHeader label="Status" field="is_active" sortable={false} />
    ),
    cell({ row }) {
      const { is_read, read_at, scheduled_at } = row.original;
      if (isScheduledNotification(row.original) && scheduled_at) {
        return (
          <span
            title={`Will be sent ${dateTimeFormatter.format(new Date(scheduled_at))}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#1D4ED8]"
          >
            <CalendarClock aria-hidden="true" className="h-3 w-3" />
            Scheduled
          </span>
        );
      }
      const Icon = is_read ? CheckCheck : Mail;
      return (
        <span
          title={
            is_read && read_at
              ? `Read ${dateTimeFormatter.format(new Date(read_at))}`
              : undefined
          }
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
            is_read
              ? "bg-[#F3F4F6] text-[#4B5563]"
              : "bg-[#d6c3a5]/30 text-[#5C4A2A]",
          )}
        >
          <Icon aria-hidden="true" className="h-3 w-3" />
          {is_read ? "Read" : "Unread"}
        </span>
      );
    },
  },
  {
    id: "created_at",
    accessorKey: "created_at",
    size: 190,
    header: () => (
      <SortableHeader
        label="Send Time"
        field="created_at"
        currentSortField={sortBy}
        currentSortOrder={sortOrder}
        onSort={onSort}
      />
    ),
    cell({ row }) {
      return (
        <span className="whitespace-nowrap tabular-nums text-[#6B7280]">
          {dateTimeFormatter.format(
            new Date(row.original.scheduled_at ?? row.original.created_at),
          )}
        </span>
      );
    },
  },
  {
    id: "actions",
    size: 120,
    header: () => <span className="sr-only">Actions</span>,
    cell({ row }) {
      const notification = row.original;
      if (!notification.broadcast_id || !isScheduledNotification(notification)) {
        return null;
      }
      return (
        <button
          type="button"
          onClick={() => onCancelScheduled(notification)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
        >
          <XCircle aria-hidden="true" className="h-3.5 w-3.5" />
          Cancel
        </button>
      );
    },
  },
];
