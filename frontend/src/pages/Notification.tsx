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





// export const Notification = () => {
//   const [notifications, setNotifications] = useState<NotificationItem[]>([]);
//   const [loading, setLoading] = useState(true);
//   const {lastNotification} = useWebSocket();
//   const unreadCount = countUnreadNotification(notifications);
//   const navigate = useNavigate();
  
// const handleRedirect = (notify: NotificationItem) => {
//   markNotificationAsRead(notify);
//   navigate(`/trips/${notify.reference_id}`);
// };
// const renderNotificationActions = (notify: NotificationItem) => {
//   if (notify.is_read) return null;

//     if (notify.type_enum === "TRIP") 
//     {
//       return (
//         <button
//           type="button"
//           className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white"
//           onClick={() => handleRedirect(notify)}
//         >
//           Direct to Trip
//         </button>
//       );
//     }
//     if (notify.type_enum === "FRIEND") {
//       return (
//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white"
//             onClick={() => markNotificationAsRead(notify)}
//           >
//             Accept
//           </button>

//           <button
//             type="button"
//             className="rounded-full bg-red-500 px-4 py-1.5 text-sm text-white"
//             onClick={() => markNotificationAsRead(notify)}
//           >
//             Decline
//           </button>
//         </div>
//       );
//     }

//   return null;
// };
//   const markNotificationAsRead = async (notify: NotificationItem) => {
//     try {
//       const response = await customFetch(`notifications/${notify.id}`, {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           is_read: true,
//           is_seen: true,
//         }),
//       });

//       if (!response.success) {
//         throw new Error("Failed to update notification");
//       }

//       setNotifications((prev) =>
//           prev.map((n) =>
//             n.id === notify.id
//               ? { ...n, is_read: true, is_seen: true }
//               : n
//         )
//       );

//       console.log("Notification marked as read");

//     } catch (error) {
//       console.error("Failed to update notification:", error);
//     }
//   };

//   useEffect(() => {
//     customFetch("notifications/?offset=0&limit=100")
//       .then((response) => {
//         if (!response.success) {
//           throw new Error(`HTTP error! status: ${response.status}`);
//         }

//         return response.data;
//       })
//       .then((data) => {
//         setNotifications(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Fetch error:", err);
//         setLoading(false);
//       });
//   }, []);
//     useEffect(() => {
//       if (lastNotification) {
//         setNotifications((prev) => {
         
//           const exists = prev.some(
//             (notify) => notify.id === lastNotification.id
//           );

         
//           if (exists) return prev;

//           // return sortNotification([lastNotification, ...prev]);
//           return [lastNotification, ...prev];
//         });
//       }
//     }, [lastNotification]);
//   return (
//     <div className="p-5">
//       {/* <h2>{lastNotification ? "is not empty notification" : "hhhh"} </h2> */}
//       <NotificationHeader length={unreadCount} />
    
//       {loading ? (
//         <p>Loading...</p>
//       ) : notifications.length === 0 ? (
//         <p>No notifications found.</p>
//       ) : (
//         <ul className="list-none p-0">
//           {notifications.map((notify) => (
//             <li
//               key={notify.id}
//               className={`my-2 flex items-start gap-3 rounded-md border border-gray-200 p-3 ${
//                 notify.is_read
//                   ? "bg-gray-50"
//                   : "border-l-4 border-l-blue-500 bg-white"
//               }`}
//             >
//               <div className="shrink-0">
//                 <ProfileAvatar />
//               </div>

//               <div className="min-w-0 flex-1">
//                 <p className="mb-3 text-sm text-gray-700">
//                   {notify.body}
//                 </p>
//                    {renderNotificationActions(notify)}
//               </div>

//               <div className="flex shrink-0 items-center gap-2">
//                 <span className="text-xs text-gray-500"> 
//                   {Math.floor(
                    
//                     (Date.now() - new Date(notify.created_at).getTime()) /
//                       (1000 * 60 * 60)
//                   )}{/* Bad code  */}
//                   h
//                 </span>

//                 {!notify.is_read && (
//                   <Circle className="size-3 fill-[var(--accent-deep)] text-[var(--accent-deep)]" />
//                 )}
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };
// export default Notification;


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
    async (notify: NotificationItem) => {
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
              is_read: true,
              is_seen: false,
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
    markNotificationAsRead(notify);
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
      if(notify.is_read === false)
      {
          return (<div className="flex items-center gap-2">
          <button
            type="button"
            className="w-48 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:opacity-90"
            onClick={() => handleRedirect(notify,`/trips/${notify.reference_id}`)}
          >
          Open group
          </button>
        </div>)
      }
      return (
        // titile Group invitation
        // You have been invited to join a group.
        // status // Pending
       
        <div className="flex w-full items-center gap-2">
        <button
          type="button"
          className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:opacity-90"
          onClick={() => handleRedirect(notify, `/trips/${notify.reference_id}`)}
        >
          View invitation
        </button>

        <button
          type="button"
          className="w-full rounded-lg border border-border bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
          onClick={() => markNotificationAsRead(notify)}
        >
          Dismiss
        </button>
      </div>

      );
    }
    if (notify.type_enum === "FRIEND") {
      return (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-full bg-accent px-4 py-1.5 text-sm text-white"
            onClick={() => handleRedirect(notify,`/trips/${notify.reference_id}`)}
          >
           View friendship
          </button>

          <button
            type="button"
            className="rounded-full bg-red-500 px-4 py-1.5 text-sm text-white"
            onClick={() => markNotificationAsRead(notify)}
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

          if (notify && !notify.is_seen) {
            observer.unobserve(entry.target);
            // markNotificationAsRead(notify);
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

  return (
    <div className="p-5">
      <NotificationHeader length={unreadCount} />

      {loading ? (
        <p>Loading...</p>
      ) : notifications.length === 0 ? (
        <p>No notifications found.</p>
      ) : (
        <ul className="list-none p-0">
          {notifications.map((notify) => (
            <li
              key={notify.id}
              data-notification-id={notify.id}
              ref={(element) => {
                if (element) {
                  notificationRefs.current.set(
                    notify.id,
                    element
                  );
                } else {
                  notificationRefs.current.delete(
                    notify.id
                  );
                }
              }}
              className={`my-2 flex items-start gap-3 rounded-md border border-gray-200 p-3 ${
                notify.is_read
                  ? "bg-gray-50"
                  : "border-l-4 border-l-blue-500 bg-white"
              }`}
            >
              <div className="shrink-0">
                {ProfileAvatar(notify.type_enum)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-3 text-sm text-gray-700">
                  {notify.body}
                </p>

                {renderNotificationActions(notify)}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-gray-500">
                  {Math.floor(
                    (Date.now() -
                      new Date(notify.created_at).getTime()) /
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
