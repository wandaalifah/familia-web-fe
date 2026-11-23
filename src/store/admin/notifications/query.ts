import { IGetListNotificationQuery } from "@/src/interfaces/admin/notifications/list";
import { create } from "zustand";

interface IManageNotificationQuery {
  notificationQuery: IGetListNotificationQuery;
  setNotificationQuery: (query: Partial<IGetListNotificationQuery>) => void;
  resetNotificationQuery: () => void;
}

const DEFAULT_QUERY: IGetListNotificationQuery = {
  page: 1,
  limit: 10,
  sort_by: "created_at",
  sort_order: "desc",
};

export const useManageNotificationQueryStore =
  create<IManageNotificationQuery>()((set, get) => ({
    notificationQuery: DEFAULT_QUERY,
    setNotificationQuery: (query) =>
      set({ notificationQuery: { ...get().notificationQuery, ...query } }),
    resetNotificationQuery: () => set({ notificationQuery: DEFAULT_QUERY }),
  }));
