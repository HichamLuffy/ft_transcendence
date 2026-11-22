import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router";
import { customFetch } from "@/lib/utils";
import { Bell, ChevronLeft, ChevronRight, Circle} from "lucide-react";
import { useWebSocket } from "@/providers/WebSocketProvider";
import Button from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import Loading from "@/components/common/Loading";
import renderNotificationActions, {
  getTimeAgo,
} from "@/components/notifications/NotificationButton";
import { NotificationIcon } from "@/components/notifications/NotificationIcon";

export type NotificationType =
  | "FRIEND"
  | "TRIP"
  | "TRIP_INVITATIONS"
  | "TRIP_JOIN_REQUEST"
  | "TRIP_JOINED"
  | "TRIP_LEFT"
  | "TRIP_MEMBER_JOINED"
  | "TRIP_MEMBER_LEFT"
  | "CITY_RATE"
  | "SYSTEM";

export interface NotificationItem {
  title: string;
  user_id: string;
  reference_id: string;
  updated_at: string | null;
  id: string;
  body: string;
  type_enum: NotificationType;
  created_at: string;
}

export const Notification = () => {
  const [notifications, setNotifications] = useState<{
    notifications: NotificationItem[];
    total: number;
  }>({ total: 0, notifications: [] });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const { lastNotification } = useWebSocket();
  const navigate = useNavigate();

  const [hasNew, sethasNew] = useState(false);

  useEffect(() => {
    setLoading(true);
    customFetch(`notifications/notifications?page=${page}`)
      .then((response) => {
        if (!response.success) {
          throw new Error("Failed to fetch notifications");
        }

        setNotifications(response.data);
      })
      .catch((error) => {
        console.error("Fetch error:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [page]);

  useEffect(() => {
    if (!lastNotification) return;

    if (page > 1) {
      sethasNew(true);
      return;
    }

    setNotifications((prev) => ({
      ...prev,
      notifications: [lastNotification, ...prev.notifications],
    }));
  }, [lastNotification]);

  if (loading) {
    return <Loading message="Loading notifications..." />;
  }

  if (notifications.notifications.length == 0) {
    return (
      <EmptyState
        title="No notifications"
        message="You don't have any notifications yet."
        icon={Circle}
      />
    );
  }

  return (
    <div className="p-5 ">
      <h1 className="text-2xl mb-6 font-bold">Notifications</h1>

      {hasNew && (
        <div className="flex items-center justify-between gap-3 p-3 mb-3 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex items-center gap-2 text-blue-800">
            <Bell className="w-5 h-5 text-blue-600 shrink-0" />
            <span className="text-sm font-medium">
              You have new notifications!
            </span>
          </div>

          <button
            className="px-3 py-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shrink-0"
            onClick={() => {
              setPage(1);
              sethasNew(false);
            }}
          >
            See them
          </button>
        </div>
      )}
      <ul className="list-none p-0 space-y-1">
        {notifications.notifications.map((notify) => {
          return (
            <li
              key={notify.id}
              className="hover:bg-muted/30 transition-all ease-in duration-200"
            >
              {/* Notifications */}

              <div className="flex items-center justify-center gap-1 p-3 border rounded-2xl border-border/50 ">
                <span>
                  <NotificationIcon avatarType={notify.type_enum} />
                </span>

                 <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <h5 className="font-sans text-sm font-semibold text-gray-900 capitalize truncate">
                      {notify.title}
                    </h5>
                    <p className="font-sans text-sm leading-5 text-gray-600 wrap-break-word line-clamp-3">
                      {notify.body}
                    </p>
                  </div>


                {renderNotificationActions(notify, navigate)}

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {getTimeAgo(notify.created_at)}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-center gap-5 mt-4" hidden={notifications.total <= 10}>
        <Button
          variant={"outline"}
          disabled={page == 1}
          onClick={() => setPage((prev) => prev - 1)}
        >
          <ChevronLeft />
        </Button>
        <span>{page}</span>
        <Button
          variant={"outline"}
          disabled={page * 10 >= notifications.total}
          onClick={() => setPage((prev) => prev + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
};

export default Notification;
