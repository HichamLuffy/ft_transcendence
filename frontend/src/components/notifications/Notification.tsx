import { compile } from 'tailwindcss';
import { useState } from 'react';
import './styles.css';
const user = {
  name: 'pablo aimar',
  imageUrl: "https://www.flaticon.com/free-icons/travel",
  imageSize: 900,
  // imageUrl: '<a href="https://www.flaticon.com/free-icons/travel" title="travel icons">Travel icons created by Magnific - Flaticon</a>',

};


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
  if (avatarType === "TRIP") {
    return (
      <img
        className="rounded-full size-12"
        src={"frontend/"}
        alt="Pablo Aimar"
      />
    );
  }
  else if (avatarType === "FRIEND") {
    return (
      <img
        // className="rounded-full size-12"
        src={user.imageUrl}
        alt="Pablo Aimar"
      />
    );
  }
  else
  {
    return (
      <img
        className="rounded-full size-12"
        src={user.imageUrl}
        alt="Pablo Aimar"
      />
    );
  }
}


export function ProfileAvatar(avatarType: string) {
  return renderAvatar(avatarType);
}

{/* That for test the notification time */}
const mockNotifications = [
  { id: 1, text: "Alex liked your photo", createdAt: "2026-11-02T08:00:00Z" }, // Today
  { id: 2, text: "Sam sent you a message", createdAt: "2026-11-01T14:30:00Z" }, // Yesterday
  { id: 3, text: "Your order has shipped", createdAt: "2026-10-29T10:15:00Z" }, // This Week
  { id: 4, text: "Welcome to the platform!", createdAt: "2026-10-20T12:00:00Z" }, // Last Week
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

