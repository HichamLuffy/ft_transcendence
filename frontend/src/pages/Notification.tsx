// import React, { useEffect, useState } from "react";
// import { BrowserRouter, Route, Routes, useNavigate } from "react-router";

// import NotificationHeader, {
//   ProfileAvatar,
// } from "@/components/notifications/Notification";
// import { customFetch } from "@/lib/utils";
// import { Circle } from "lucide-react";
// import { useWebSocket } from "@/providers/WebSocketProvider";
// import Home from "./Home";


// //  FRIEND = 'FRIEND' 
// //     LIKE = 'LIKE'
// //     TRIP = 'TRIP'
// //     TRIP_INVITATIONS = 'TRIP_INVITATIONS'
// //     SYSTEM = 'SYSTEM'
// interface NotificationItem {
//   title: string;
//   user_id: string;
//   is_seen: boolean;
//   reference_id: string;
//   updated_at: string;
//   is_read: boolean;
//   id: string;
//   body: string;
//   type_enum: string;
//   created_at: string;
// }

// function countUnreadNotification(notifications: NotificationItem[]) {
//   return notifications.filter((notify) => !notify.is_read).length;
// }








import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import { useNavigate } from "react-router";
import NotificationHeader, {
  ProfileAvatar,
} from "@/components/notifications/Notification";
import { customFetch } from "@/lib/utils";
import { Circle } from "lucide-react";
import { useWebSocket } from "@/providers/WebSocketProvider";
import Button from "@/components/common/Button";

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

function countUnreadNotification(
  notifications: NotificationItem[]
) {
  return notifications.filter(
    (notify) => !notify.is_read
  ).length;
}

export const Notification = () => {
  const [notifications, setNotifications] = useState<
    NotificationItem[]
  >([]);

  const [loading, setLoading] = useState(true);

  const { lastNotification } = useWebSocket();
  const navigate = useNavigate();

  const unreadCount = countUnreadNotification(notifications);

  const notificationRefs = useRef(
    new Map<string, HTMLLIElement>()
  );

  const pendingReadIds = useRef(new Set<string>());

  
  const markNotificationAsRead = useCallback(
    async (notify: NotificationItem, read:boolean, seen:boolean) => {
      if (
        notify.is_read ||
        pendingReadIds.current.has(notify.id)
      ) {
        return;
      }

      pendingReadIds.current.add(notify.id);

      try {
        const response = await customFetch(
          `notifications/${notify.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              is_read: read,
              is_seen: seen,
            }),
          }
        );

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
      } catch (error) {
        console.error("Failed to update notification:", error);
      } finally {
        pendingReadIds.current.delete(notify.id);
      }
    },
    []
  );

  // Redirect to trip
  const handleRedirect = (notify: NotificationItem, path:string) => {
    markNotificationAsRead(notify, true, true);
    // todo: The person handle invitation of trip has to tell me when the notification is accept
    navigate(path);
  };

/**
 * I found new idea about the seen flags make dismiss when user click dismiss
 */
  const renderNotificationActions = (
    notify: NotificationItem
  ) => {
    if (notify.type_enum === "TRIP") {
      //title :Group invitation accepted
      //body :You are now a member of this group.
      // status :Joined
      if(notify.is_read === true)
      {
          return (<div className="flex items-center gap-2">
          <Button
            className="ml-auto  bg-transparent rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:bg-[var(--accent)] hover:text-white"
            onClick={() => handleRedirect(notify,`/trips/${notify.reference_id}`)}
          >
          View Trip
          </Button>
        </div>)
      }
      return (
        // titile Group invitation
        // You have been invited to join a group.
        // status // Pending
       
        <div className="flex  items-center gap-2">
        <Button
  
          className="ml-auto bg-transparent  rounded-full px-4 py-2 text-sm font-medium text-accent underline transition-all hover:bg-accent hover:text-white hover:cursor-pointer"
          onClick={() => handleRedirect(notify, `/trips/${notify.reference_id}`)}
        >
        View invitation
        </Button>

        {/* <button
          type="button"
          className="w-full rounded-lg border border-border bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
          onClick={() => markNotificationAsRead(notify)}
        >
          Dismiss
        </button> */}
      </div>

      );
    }
    if (notify.type_enum === "FRIEND") {
      return (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-full bg-accent px-4 py-1.5 text-sm text-white"
            onClick={() => handleRedirect(notify,`/profile/${notify.reference_id}`)}
          >
           View friendship
          </button>

          <button
            type="button"
            className="rounded-full bg-red-500 px-4 py-1.5 text-sm text-white"
            onClick={() => markNotificationAsRead(notify, true, true)}
          >
          Dismiss
          </button>
        </div>
      );
    }

    return null;
  };


  useEffect(() => {
    customFetch("notifications/?offset=0&limit=100")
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
  }, []);

  useEffect(() => {
    if (!lastNotification) return;

    setNotifications((prev) => {
      const exists = prev.some(
        (notify) => notify.id === lastNotification.id
      );

      if (exists) return prev;

      return [lastNotification, ...prev];
    });
  }, [lastNotification]);


  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const notifyId = (
            entry.target as HTMLLIElement
          ).dataset.notificationId;

          if (!notifyId) return;

          const notify = notifications.find(
            (n) => n.id === notifyId
          );

          if (notify && !notify.is_seen ) {
            observer.unobserve(entry.target);
            if (notify.type_enum !== "FRIEND" && notify.type_enum !== "TRIP" )
            markNotificationAsRead(notify, false, true);
          }
        });
      },
      {
        threshold: 0.5,
      }
    );

    notificationRefs.current.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [notifications, loading, markNotificationAsRead]);

 
const getTimeAgo = (dateString: string) => {
  const hours = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60)
  );
  return `${hours}h`;
};

// ... inside your main component:

return (
  <div className="p-5">
    <NotificationHeader length={unreadCount} />

    {loading ? (
      <p className="text-gray-500">Loading...</p>
    ) : notifications.length === 0 ? (
      <p className="text-gray-500">No notifications found.</p>
    ) : (
      <ul className="list-none p-0">
        {notifications.map((notify) => {
          const isUnread = !notify.is_read;

          return (
            <li
              key={notify.id}
              data-notification-id={notify.id}
              ref={(element) => {
                if (element) {
                  notificationRefs.current.set(notify.id, element);
                } else {
                  notificationRefs.current.delete(notify.id);
                }
              }}
              className={`my-1  gap-3 rounded-md border-b border-gray-200 p-3 transition-colors ${
                isUnread
                  ? "border-l-4 border-l-blue-500 bg-[var(--tint)] hover:bg-blue-50"
                  : "bg-white hover:bg-[var(--tint)]"
              }`}
            >
              <div className="flex justify-center items-center gap-2">

              <span className="">
                {ProfileAvatar(notify.type_enum)}
              </span>
              
              {/* <span className="font-medium text-gray-900">
                {notify.title || "New update"}
              </span>{" "} */}
            
              <span className="min-w-0 flex-1 text-sm text-gray-700">
                {notify.body}
              </span>
                {renderNotificationActions(notify)}

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-gray-500">
                  {getTimeAgo(notify.created_at)}
                </span>

                {(
                  <Circle className={`${isUnread? '' : 'hidden'} size-3 fill-[var(--accent-deep)] text-[var(--accent-deep)]`} />
                )}
              </div>
        </div>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);
};

export default Notification;
