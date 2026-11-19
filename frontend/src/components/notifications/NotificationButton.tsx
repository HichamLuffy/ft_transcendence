import type {NotificationItem}  from '@/pages/Notification';

import Button from "../common/Button";

import { Link, useNavigate, type NavigateFunction } from "react-router";

function handleRedirect (notify : NotificationItem)
{

  if (notify.type_enum === "TRIP_INVITATIONS")
  {
    return <Link to={`/trips/${notify.reference_id}`}>view</Link>
  }
  else if (notify.type_enum === "FRIEND")
  {
    return <Link to={`/profile/${notify.reference_id}`}>view</Link>
  }
  else
    return <></>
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
    handleRedirect(notify)
	)
}

export default renderNotificationActions;