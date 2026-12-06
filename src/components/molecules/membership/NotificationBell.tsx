"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { IUserNotification } from "@/src/interfaces/user/notification";
import { formatRelativeTime } from "@/src/utils/common/date";
import {
  useUnreadNotificationCountQuery,
  useUserNotificationsQuery,
} from "@/src/services/query/user/notification";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/src/services/mutation/user/notification";

const LIST_LIMIT = 20;
const MAX_BADGE_COUNT = 99;
const PANEL_ID = "notification-panel";

interface NotificationRowProps {
  notification: IUserNotification;
  onSelect: (notification: IUserNotification) => void;
}

const NotificationRow = ({ notification, onSelect }: NotificationRowProps) => (
  <li>
    <button
      type="button"
      onClick={() => onSelect(notification)}
      className={`w-full text-left px-4 py-3 flex gap-3 items-start border-b border-stone-100 last:border-b-0 transition-colors active:bg-stone-200/70 ${
        notification.is_read
          ? "bg-white hover:bg-stone-50"
          : "bg-amber-50/70 hover:bg-amber-50"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
          notification.is_read ? "bg-transparent" : "bg-blue-500"
        }`}
      />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span
          className={`block text-xs leading-snug ${
            notification.is_read
              ? "font-medium text-slate-600"
              : "font-extrabold text-slate-900"
          }`}
        >
          {notification.title}
        </span>
        <span className="block text-xs text-slate-500 leading-relaxed break-words">
          {notification.message}
        </span>
        <span className="block text-[11px] text-slate-400 pt-0.5">
          {formatRelativeTime(notification.created_at)}
        </span>
      </span>
      {!notification.is_read && <span className="sr-only">Belum dibaca</span>}
    </button>
  </li>
);

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { data: unreadCount = 0 } = useUnreadNotificationCountQuery();
  const { data, isLoading, isError } = useUserNotificationsQuery(
    { page: 1, limit: LIST_LIMIT },
    open,
  );
  const markRead = useMarkNotificationReadMutation();
  const markAllRead = useMarkAllNotificationsReadMutation();

  const items = data?.items ?? [];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (notification: IUserNotification) => {
    if (!notification.is_read) markRead.mutate(notification.id);
  };

  const badgeLabel =
    unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(unreadCount);

  return (
    <div ref={containerRef} className="sm:relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifikasi, ${unreadCount} belum dibaca`
            : "Notifikasi"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((current) => !current)}
        className={`relative inline-flex items-center justify-center w-9 h-9 rounded-full text-slate-700 transition-all hover:bg-stone-300 active:scale-95 active:bg-stone-400/70 ${
          open ? "bg-stone-300" : "bg-stone-200/70"
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold leading-none flex items-center justify-center ring-2 ring-[#FAF8F5]"
          >
            {badgeLabel}
          </span>
        )}
      </button>

      <div
        id={PANEL_ID}
        role="dialog"
        aria-label="Daftar notifikasi"
        aria-hidden={!open}
        inert={!open}
        className={`fixed left-4 right-4 top-[5.5rem] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 z-50 origin-top-right rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden transition duration-150 ease-out ${
          open
            ? "opacity-100 scale-100 translate-y-0 visible"
            : "opacity-0 scale-95 -translate-y-1 invisible pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-stone-100">
          <h2 className="text-sm font-extrabold text-slate-900">Notifikasi</h2>
          <button
            type="button"
            disabled={unreadCount === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6B28] hover:text-[#B88E39] hover:underline disabled:opacity-40 disabled:no-underline disabled:cursor-not-allowed transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Tandai semua sudah dibaca
          </button>
        </div>

        <div className="max-h-[350px] overflow-y-auto overscroll-contain">
          {isLoading && (
            <p className="px-4 py-8 text-center text-xs text-slate-500">
              Memuat notifikasi…
            </p>
          )}

          {isError && (
            <p className="px-4 py-8 text-center text-xs text-red-700">
              Gagal memuat notifikasi. Silakan coba lagi.
            </p>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <div className="px-4 py-10 flex flex-col items-center gap-2 text-center text-slate-500">
              <BellOff className="w-8 h-8 text-stone-300" />
              <p className="text-sm font-semibold">Belum ada notifikasi</p>
            </div>
          )}

          {items.length > 0 && (
            <ul>
              {items.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onSelect={handleSelect}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationBell;
