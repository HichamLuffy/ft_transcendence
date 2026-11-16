import type {NotificationItem}  from '@/pages/Notification';

import Button from "../common/Button";

import { Link, useNavigate, type NavigateFunction } from "react-router";

function handleRedirect (path:string, navigate: NavigateFunction)
{
	// markNotificationAsRead(notify, true, true);
	// todo: The person handle invitation of trip has to tell me when the notification is accept
		navigate(path);
	};


export function getTimeAgo (dateString: string){
  const hours = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60)
  );

  if (hours <= 24) return `${hours}h`;

  const days = Math.floor(hours / 24);

  if (days <= 7) return `${days}d`;

  const weeks = Math.floor(days / 7);

  return `${weeks}w`;
};

function renderNotificationActions  (notify : NotificationItem, navigate: NavigateFunction)
{
	return(
		<Link to={notify.type_enum.includes("TRIP") ? `/trips/${notify.reference_id}` : `/profile/${notify.reference_id}`}>view</Link>
	)
}

export default renderNotificationActions;