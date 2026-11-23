import NotificationsTable from "@/src/components/molecules/admin/notifications/table";
import ManageNotificationsTitle from "@/src/components/molecules/admin/notifications/title";

const ManageNotifications = () => {
  return (
    <div className="flex flex-col gap-6">
      <ManageNotificationsTitle />
      <NotificationsTable />
    </div>
  );
};

export default ManageNotifications;
