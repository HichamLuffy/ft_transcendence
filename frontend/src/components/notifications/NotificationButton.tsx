import type {NotificationItem}  from '@/pages/Notification';


import { Link } from "react-router";

function handleRedirect (notify : NotificationItem)
{

  if (notify.type_enum === "TRIP_INVITATIONS")
  {
    return <Link to={`/trips/${notify.reference_id}`} className='hover:underline'>view</Link>
  }
  else if (notify.type_enum === "FRIEND")
  {
    return <Link to={`/profile/${notify.reference_id}`} className='hover:underline'>view</Link>
  }
  else if (notify.type_enum === "CITY_RATE")
  {
    return <Link to={`/places/id/${notify.reference_id}/?kind=city`} className='hover:underline'>view</Link>
  }
  else if (notify.type_enum === "TRIP")
  {    
    return <Link to={`/trips/${notify.reference_id}`} className='hover:underline'>view</Link>
  }
  else
    null
};



export function getTimeAgo(dateString: string): string {
  const elapsed = Date.now() - new Date(dateString).getTime();

  const minutes = Math.floor(elapsed / (1000 * 60));

  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d`;

  const weeks = Math.floor(days / 7);

  return `${weeks}w`;
}


function renderNotificationActions  (notify : NotificationItem)
{
	return(
    handleRedirect(notify)
	)
}

export default renderNotificationActions;