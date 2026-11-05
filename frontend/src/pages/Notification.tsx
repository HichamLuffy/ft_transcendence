import React, { useEffect, useState } from "react";
import NotificationHeader, {
  ProfileAvatar,
} from "@/components/notifications/Notification";
import { customFetch } from "@/lib/utils";
import { Circle } from "lucide-react";
import { useWebSocket } from "@/providers/WebSocketProvider";


//  FRIEND = 'FRIEND' 
//     LIKE = 'LIKE'
//     TRIP = 'TRIP'
//     TRIP_INVITATIONS = 'TRIP_INVITATIONS'
//     SYSTEM = 'SYSTEM'
interface NotificationItem {
  title: string;
  user_id: string;
  is_seen: boolean;
  reference_id: string;
  updated_at: string;
  is_read: boolean;
  id: string;
  body: string;
  type_enum: string;
  created_at: string;
}

function countUnreadNotification(notifications: NotificationItem[]) {
  return notifications.filter((notify) => !notify.is_read).length;
}

// function sortNotificationByTime(notifications: NotificationItem[]) {
//   return [...notifications].sort(
//     (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
//   );
// }

// function sortNotification(notifications: NotificationItem[]) {
//    console.log("=====================================================================>");
//   return [...notifications].sort((a, b) => {
//     const dateA = new Date(a.created_at).getTime();
//     const dateB = new Date(b.created_at).getTime();
//     console.log(dateA);
//     return dateB - dateA;
//   });
// }

// function sortNotification(notifications: NotificationItem[]) {
//   return [...notifications].sort((a, b) => {
//     const getPriority = (n: NotificationItem) => {
//       if (!n.is_seen) return 1;
//       if (!n.is_read) return 2;
//       return 3;
//     };

//     const priorityDifference = getPriority(a) - getPriority(b);

//     if (priorityDifference !== 0) {
//       return priorityDifference;
//     }

//     return (
//       new Date(b.created_at).getTime() -
//       new Date(a.created_at).getTime()
//     );
//   });
// }

export const Notification = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const {lastNotification} = useWebSocket();
  const unreadCount = countUnreadNotification(notifications);
  
  const {status} = useWebSocket()


  const markNotificationAsRead = async (notify: NotificationItem) => {
    try {
      const response = await customFetch(`notifications/${notify.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_read: true,
          is_seen: true,
        }),
      });

      if (!response.success) {
        throw new Error("Failed to update notification");
      }

      setNotifications((prev) =>
          prev.map((n) =>
            n.id === notify.id
              ? { ...n, is_read: true, is_seen: true }
              : n
        )
      );

      console.log("Notification marked as read");

    } catch (error) {
      console.error("Failed to update notification:", error);
    }
  };

  useEffect(() => {
    customFetch("notifications/?offset=0&limit=100")
      .then((response) => {
        if (!response.success) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.data;
      })
      .then((data) => {
        setNotifications(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);
    useEffect(() => {
      if (lastNotification) {
        setNotifications((prev) => {
         
          const exists = prev.some(
            (notify) => notify.id === lastNotification.id
          );

         
          if (exists) return prev;

          // return sortNotification([lastNotification, ...prev]);
          return [lastNotification, ...prev];
        });
      }
    }, [lastNotification]);
  return (
    <div className="p-5">
      <h2>{lastNotification ? "is not empty notification" : "hhhh"} </h2>
      <NotificationHeader length={unreadCount} />
      {status}
      <NotificationHeader length={notifications.length} />

      {loading ? (
        <p>Loading...</p>
      ) : notifications.length === 0 ? (
        <p>No notifications found.</p>
      ) : (
        <ul className="list-none p-0">
          {notifications.map((notify) => (
            <li
              key={notify.id}
              className={`my-2 flex items-start gap-3 rounded-md border border-gray-200 p-3 ${
                notify.is_read
                  ? "bg-gray-50"
                  : "border-l-4 border-l-blue-500 bg-white"
              }`}
            >
              <div className="shrink-0">
                <ProfileAvatar />
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-3 text-sm text-gray-700">
                  {notify.body}
                </p>

                {!notify.is_read && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white"
                      onClick={() => markNotificationAsRead(notify)}
                    >
                      Accept
                    </button>

                    <button
                      type="button"
                      className="rounded-full bg-red-500 px-4 py-1.5 text-sm text-white"
                      onClick={() => markNotificationAsRead(notify)}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-gray-500">
                  {Math.floor(
                    (Date.now() - new Date(notify.created_at).getTime()) /
                      (1000 * 60 * 60)
                  )}
                  h
                </span>

                {!notify.is_read && (
                  <Circle className="size-3 fill-[var(--accent-deep)] text-[var(--accent-deep)]" />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
export default Notification;


