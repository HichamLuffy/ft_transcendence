import type { NotificationType } from "@/pages/Notification";
import {
  Plane,
  UserPlus,
  UserMinus,
  Users,
  Check,
  LogOut,
  Star,
  Info,
  Send,
} from "lucide-react";


export function NotificationIcon({avatarType}: {avatarType: NotificationType}) {
  const avatarConfig = {
   FRIEND: {
    icon: UserPlus,
    bg: "bg-blue-100",
    color: "text-indigo-600",
    iconClass: "w-5 h-5 shrink-0",
    },
    TRIP: {
      icon: Plane,
      bg: "bg-blue-100",
      color: "text-blue-600",
    },
    TRIP_INVITATIONS: {
      icon: Send,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
    },
    TRIP_JOIN_REQUEST: {
      icon: Users,
      bg: "bg-orange-100",
      color: "text-orange-600",
    },
    TRIP_JOINED: {
      icon: Check,
      bg: "bg-green-100",
      color: "text-green-600",
    },
    TRIP_LEFT: {
      icon: LogOut,
      bg: "bg-gray-100",
      color: "text-gray-600",
    },
    TRIP_MEMBER_JOINED: {
      icon: UserPlus,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
    },
    TRIP_MEMBER_LEFT: {
      icon: UserMinus,
      bg: "bg-rose-100",
      color: "text-rose-600",
    },
    CITY_RATE: {
      icon: Star,
      bg: "bg-yellow-100",
      color: "text-yellow-600",
    },
    SYSTEM: {
      icon: Info,
      bg: "bg-gray-100",
      color: "text-gray-600",
    },
  };

  const config = avatarConfig[avatarType] ?? avatarConfig.SYSTEM;
  const Icon = config.icon;

  return (
    <div className={`p-2 rounded-full ${config.bg}`}>
      <Icon className={config.color} size={20} />
    </div>
  );
}