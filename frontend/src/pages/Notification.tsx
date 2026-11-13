

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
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




function countUnreadNotification(notifications: NotificationItem[]) {
  return notifications.filter((notify) => !notify.is_read).length;
}

export const Notification = () => {
  // const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [groups, setGroups] = useState<NotificationItem>({
  Today: [],
  Yesterday: [],
  "This Week": [],
  Earlier: [],
});

const allNotifications = useMemo(
  () => Object.values(groups).flat(),
  [groups]
);

const unreadCount = countUnreadNotification(allNotifications);

  const [loading, setLoading] = useState(true);

  const { lastNotification } = useWebSocket();
  const navigate = useNavigate();

  

  const notificationRefs = useRef(
    new Map<string, HTMLLIElement>()
  );

  const pendingReadIds = useRef(new Set<string>());

  const markNotificationAsRead = useCallback(
  async (notify: NotificationItem, read: boolean, seen: boolean) => {
    if (
      (notify.is_read || !read) &&
      (notify.is_seen || !seen)
    ) {
      console.log("=============================================\n");
      console.log("=[TEST IF TYPE IS VALID]=\n");
      console.log("=============================================\n");

      return;
    }

    if (pendingReadIds.current.has(notify.id)) return;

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
            ...(read && { is_read: true }),
            ...(seen && { is_seen: true }),
          }),
        }
      );

      if (!response.success) {
        throw new Error("Failed to update notification");
      }

      setGroups((prev) => {
        const updated = { ...prev };

        for (const key of Object.keys(updated)) {
          updated[key] = updated[key].map((n) =>
            n.id === notify.id
              ? {
                  ...n,
                  is_read: n.is_read || read,
                  is_seen: n.is_seen || seen,
                }
              : n
          );
        }

        return updated;
      });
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
       
        <div className="flex  items-center gap-2">
        <Button
  
          className="ml-auto bg-transparent  rounded-full px-4 py-2 text-sm font-medium text-accent transition-all hover:bg-accent hover:text-white hover:cursor-pointer"
          onClick={() => handleRedirect(notify, `/trips/${notify.reference_id}`)}
        >
        View invitation
        </Button>

      </div>

      );
    }
    if (notify.type_enum === "FRIEND") {
      return (
        <div className="flex items-center gap-2">
          <button
          className="ml-auto bg-transparent  rounded-full px-4 py-2 text-sm font-medium text-accent transition-all hover:bg-accent hover:text-white hover:cursor-pointer"
            
            onClick={() => handleRedirect(notify,`/profile/${notify.reference_id}`)}
          >
           View friendship
          </button>

        </div>
      );
    }

    return null;
  };


  useEffect(() => {
  customFetch("notifications/notifications?offset=0&limit=100")
    .then((response) => {
      if (!response.success) {
        throw new Error("Failed to fetch notifications");
      }

      setGroups(response.data);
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

    setGroups((prev) => {
      const exists = Object.values(prev)
        .flat()
        .some((notify) => notify.id === lastNotification.id);

      if (exists) return prev;

      return {
        ...prev,
        Today: [lastNotification, ...prev.Today],
      };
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

        const notify = allNotifications.find(
          (n) => n.id === notifyId
        );

        if (!notify || notify.is_seen) return;

        if (notify.type_enum === "SYSTEM" 
         || notify.type_enum === "TRIP_INVITATIONS" 
        ) 
        {
          console.log("=============================================\n");
          console.log("=[TEST IF TYPE IS VALID]=\n");
          console.log("=============================================\n");
          observer.unobserve(entry.target);
          markNotificationAsRead(notify, true, true);
        }
      });
    },
    { threshold: 0.5 }
  );

  notificationRefs.current.forEach((element) => {
    observer.observe(element);
  });

  return () => observer.disconnect();
}, [allNotifications, loading, markNotificationAsRead]);
 
const getTimeAgo = (dateString: string) => {
  const hours = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60)
  );
  return `${hours}h`;
};


return (
  <div className="p-5 ">
    <NotificationHeader length={unreadCount} /> 
    {loading ? (
      <p className="text-gray-500">Loading...</p>
    ) : allNotifications.length  === 0 ? (
      <p className="text-gray-500">No notifications found.</p>
    ) : (

        <ul className="list-none p-0">
          {Object.entries(groups).map(([title, notifications]) => {
            if (notifications.length === 0) return null;

            return (
              <li key={title} className="mb-5">
                {/* Group title */}
                <h3 className="mb-3 text-sm font-semibold text-gray-500">
                  {title}
                </h3>

                {/* Notifications */}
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
                        className={`my-1 gap-3 rounded-md border-b border-gray-200 p-1 transition-colors ${
                          isUnread
                            ? "border-l-3 border-l-blue-500 bg-[var(--tint)] hover:bg-blue-50"
                            : "bg-white hover:bg-[var(--tint)]"
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Circle
                            className={`${
                              isUnread ? "" : "hidden"
                            } size-2 fill-[var(--accent-deep)] text-[var(--accent-deep)]`}
                          />

                          <span>
                            {ProfileAvatar(notify.type_enum)}
                          </span>

                          <span className="min-w-auto flex-1 text-sm text-gray-700">
                            {notify.body}
                          </span>

                          {renderNotificationActions(notify)}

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
              </li>
            );
          })}
        </ul>

    )}
  </div>
);
};

export default Notification;
