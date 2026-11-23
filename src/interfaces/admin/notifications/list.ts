import type {
  IUserNotification,
  NotificationCategory,
} from "@/src/interfaces/user/notification";

export type { NotificationCategory };

export interface IGetListNotificationQuery {
  page: number;
  limit: number;
  sort_by?: "created_at" | "target_due_date";
  sort_order?: "asc" | "desc";
  category?: NotificationCategory;
  is_read?: boolean;
  petId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

/** Admin view of a reminder: the customer-facing notification plus its recipient. */
export interface IAdminNotification extends IUserNotification {
  users: {
    id: string;
    first_name: string;
    last_name: string;
    phone: string;
  };
}
