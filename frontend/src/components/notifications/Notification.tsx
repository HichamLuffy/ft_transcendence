import { compile } from 'tailwindcss';
import { useState } from 'react';
import './styles.css';
import { Info, Plane, User, UserPlus } from 'lucide-react';



// const handlePostRequest = async (notify: NotificationItem) => {
//   try {
//     const response = await customFetch("/friends", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         user_id: notify.sender_id,
//       }),
//     });

//     if (!response.success) {
//       throw new Error("Request failed");
//     }

//     setNotifications((prev) =>
//       prev.filter((n) => n.id !== notify.id)
//     );

//     showToast("Friend request accepted!", "success");

//   } catch (error) {
//     showToast("Failed to accept friend request", "error");
//   }
// };

// const handleDeclineRequest = async (notify: NotificationItem) => {
//   try {
//     const response = await customFetch("/friends", {
//       method: "DELETE",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         user_id: notify.sender_id,
//       }),
//     });

//     if (!response.success) {
//       throw new Error("Failed to decline request");
//     }

//     setNotifications((prev) =>
//       prev.filter((n) => n.id !== notify.id)
//     );

//     showToast("Friend request declined", "success");

//   } catch {
//     showToast("Failed to decline request", "error");
//   }
// };



function renderAvatar(avatarType: string) {
  if (avatarType === "TRIP_INVITATIONS") {
    return (
      // <img
      //   className="rounded-full size-12"
      //   src={"../../src/assets/plane.svg"}
      //   alt="Pablo Aimar"
      // />
      <div className='p-2 rounded-full bg-[var(--tint)]' >
        <Plane className=' text-[var(--accent-light)]' />

      </div>
    );
  }
  else if (avatarType === "FRIEND") {
    return (
      <div  className='p-2 rounded-full bg-amber-100' >
        <UserPlus className=' text-amber-300'/>
      </div>
      // <img
      //   className="rounded-full size-12"
      //   src={"../../src/assets/user-round-plus.svg"}
      //   alt="Pablo Aimar"
      // />
    );
  }
  else
  {
    return (
      <div  className='p-2 rounded-full bg-gray-100' >
        <Info  className=' text-gray-300'/>
      </div>
    
    );
  }
}


export function ProfileAvatar(avatarType: string) {
  return renderAvatar(avatarType);
}

{/* That for test the notification time */}
const mockNotifications = [
  // Today
  { id: 1, text: "Alex liked your photo", createdAt: "2026-11-10T08:00:00Z" },
  { id: 2, text: "Sam sent you a message", createdAt: "2026-11-10T09:30:00Z" },
  { id: 3, text: "You have a new follower", createdAt: "2026-11-10T10:15:00Z" },
  { id: 4, text: "Your profile was viewed", createdAt: "2026-11-10T11:00:00Z" },

  // Yesterday
  { id: 5, text: "Emma commented on your post", createdAt: "2026-11-09T08:00:00Z" },
  { id: 6, text: "Your order has shipped", createdAt: "2026-11-09T12:30:00Z" },
  { id: 7, text: "Michael mentioned you", createdAt: "2026-11-09T15:15:00Z" },
  { id: 8, text: "Your password was updated", createdAt: "2026-11-09T18:00:00Z" },

  // This Week (previous 7 days, excluding today and yesterday)
  { id: 9, text: "Lisa shared a document with you", createdAt: "2026-11-08T09:00:00Z" },
  { id: 10, text: "You received a new review", createdAt: "2026-11-07T14:30:00Z" },
  { id: 11, text: "Your subscription was renewed", createdAt: "2026-11-06T11:15:00Z" },
  { id: 12, text: "David invited you to a group", createdAt: "2026-11-05T16:00:00Z" },

  // Last Week / Older
  { id: 13, text: "Welcome to the platform!", createdAt: "2026-11-02T10:00:00Z" },
  { id: 14, text: "Your account settings were changed", createdAt: "2026-11-01T13:30:00Z" },
  { id: 15, text: "New features are available", createdAt: "2026-10-30T09:15:00Z" },
  { id: 16, text: "You completed your profile", createdAt: "2026-10-25T17:00:00Z" },
];


const getNotificationGroup = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  
  const currentDay = today.getDay(); 
  const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1; 
  const startOfThisWeek = new Date(today);
  startOfThisWeek.setDate(today.getDate() - distanceToMonday);

  if (date >= today) return 'Today';
  if (date >= yesterday) return 'Yesterday';
  if (date >= startOfThisWeek) return 'This Week';
  return 'Last Week & Earlier';
};


const groupNotifications = (notifications) => {
  const groups = {
    'Today': [],
    'Yesterday': [],
    'This Week': [],
    'Last Week & Earlier': []
  };

  notifications.forEach(notification => {
    const groupName = getNotificationGroup(notification.createdAt);
    groups[groupName].push(notification);
  });

  return groups;
};

//
export function NotificationList() {
  
  const groupedNotifications = groupNotifications(mockNotifications);

  return (
    <div className="notification-container">
      <h2>Notifications</h2>
      {Object.entries(groupedNotifications).map(([timeLabel, items]) => {
        if (items.length === 0) return null;
        return (
          <div key={timeLabel} className="notification-group">
            <h3>{timeLabel}</h3>
            <ul>
              {items.map(item => (
                <li key={item.id}>{item.text}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}



// function ButtonComponent({ isVisible }) {
//   return (
//     <div>
//       {isVisible && <p>This content is visible because the statement is true!</p>}
//     </div>
//   );
// }


function NotificationHeader({ length }: { length: number }) {
  return (
    <>
      <div>
        <b>Notifications</b>{' '}
        <span 
          className="number-circle" 
          style={{
            width: "20px", 
            height: "20px",
            borderRadius: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center", 
            background: "#EAF4FF", 
            color: "black",
            fontFamily: "sans-serif",
            fontWeight: "bold",
            fontSize: "10px",
            marginLeft: "8px"
          }}
        >
          {length}
        </span>
      </div>
    </>
  );
}

export default NotificationHeader

