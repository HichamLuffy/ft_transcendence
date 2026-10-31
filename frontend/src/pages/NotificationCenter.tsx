import React, { useState, useEffect } from 'react';
import NotificationHeader from "../components/notifications/Notification"

const NotificationCenter = () => {
  return (
    <div className="notification-center">
      <NotificationHeader length={10} />
    </div>
  );
};

export default NotificationCenter;