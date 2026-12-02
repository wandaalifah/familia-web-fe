export type NotificationCategory =
  | "PRE_VACCINE_DEWORMING"
  | "VACCINE_REMINDER"
  | "DEWORMING_ROUTINE"
  | "OUTPATIENT_CONTROL"
  | "POST_INPATIENT_CONTROL"
  | "GROOMING_REMINDER"
  | "PET_BIRTHDAY"
  | "MANUAL";

export interface IGetUserNotificationQuery {
  page: number;
  limit: number;
  category?: NotificationCategory;
  is_read?: boolean;
}

export interface IUserNotification {
  id: string;
  /** Null for notifications not tied to a pet (e.g. MANUAL). */
  petId: string | null;
  userId: string;
  category: NotificationCategory;
  /** Due date (start of day, Asia/Jakarta) the reminder is about. Null when there is none. */
  target_due_date: string | null;
  title: string;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  pet: {
    id: string;
    name: string;
    species: string | null;
  } | null;
}

export interface IUnreadNotificationCount {
  unread: number;
}
