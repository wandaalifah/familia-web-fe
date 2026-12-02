import type {
  IUserNotification,
  NotificationCategory,
} from "@/src/interfaces/user/notification";

export type { NotificationCategory };

export type NotificationDeliveryStatus = "SCHEDULED" | "SENT";

export interface IGetListNotificationQuery {
  page: number;
  limit: number;
  sort_by?: "created_at" | "target_due_date";
  sort_order?: "asc" | "desc";
  category?: NotificationCategory;
  is_read?: boolean;
  /** SCHEDULED = not due yet (hidden from the customer), SENT = visible to the customer. */
  status?: NotificationDeliveryStatus;
  broadcast_id?: string;
  petId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

/** Admin view of a reminder: the customer-facing notification plus its recipient. */
export interface IAdminNotification extends IUserNotification {
  /** Groups the rows of one manual notification; null for automatic reminders. */
  broadcast_id: string | null;
  /** When the customer starts seeing it; null for automatic reminders (visible at once). */
  scheduled_at: string | null;
  users: {
    id: string;
    first_name: string;
    last_name: string;
    phone: string;
  };
}

export type NotificationRecipientMode = "SELECTED" | "ALL";

export interface ICreateNotificationRequest {
  title: string;
  message: string;
  /** ISO 8601 ending in Z. For "send now" the client sends the current time. */
  scheduled_at: string;
  recipient_mode: NotificationRecipientMode;
  /** Required for SELECTED, not allowed for ALL. */
  userIds?: string[];
}

export interface ICreateNotificationResponse {
  broadcast_id: string;
  recipients: number;
  scheduled_at: string;
}

export interface ICancelBroadcastResponse {
  broadcast_id: string;
  cancelled: number;
}
