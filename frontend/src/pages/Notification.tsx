import NotificationHeader from "@/components/notifications/Notification";





import React, { useState, useEffect } from "react";
import { data } from "react-router";

// Updated interface to match your exact backend schema payload
interface NotificationItem {
  title: string;
  user_id: string;
  is_seen: boolean;
  reference_id: string;
  updated_at: string;
  is_read: boolean;
  id: string;
  body: string;
  type_enum: "FRIEND" | string;
  created_at: string;
}

export const Notification = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    
    // todo: just: '/api/notification/notifications/?offset=0&limit=100'
    fetch('https://localhost:8443/api/notification/notifications/?offset=0&limit=100')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log("Fetched notifications successfully:", data);
        setNotifications(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);
  console.log(notifications.length)
  console.log(data)
  console.log("data.name")

  // return (
  //   <div style={{ padding: "20px" }}>
  //     < NotificationHeader length={notifications.length} />
  //     {loading ? (
  //       <p>Loading...</p>
  //     ) : notifications.length === 0 ? (
  //       <p>No notifications found.</p>
  //     ) : (
  //       <ul style={{ listStyleType: "none", padding: 0 }}>
  //         {notifications.map((notif) => (
  //           <li 
  //             key={notif.id} 
  //             style={{
  //               padding: "12px",
  //               margin: "8px 0",
  //               border: "1px solid #ddd",
  //               borderRadius: "6px",
  //               backgroundColor: notif.is_read ? "#f9f9f9" : "#fff",
  //               borderLeft: notif.is_read ? "1px solid #ddd" : "4px solid #007bff"
  //             }}
  //           >   
  //             <p className="body">

  //               <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSs7DC9khL-kMLrYVYWVwacpvUPTNzPonGPAYO7Tpz1XEFRE9NVcDb5l0c&s=10" alt="test image" />

  //               <span>{notif.name ? notif.name : " username test"} <br /></span>

  //               {notif.type_enum}

  //               {notif.body}

  //             </p>
  //             <small style={{ color: "#aaa" }}>
  //               {new Date(notif.create_at).toLocaleDateString()}
  //             </small>
  //           </li>
  //         ))}
  //       </ul>
  //     )}
  //   </div>
  // );
};



export default Notification