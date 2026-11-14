import type {NotificationItem}  from '@/pages/Notification';

import Button from "../common/Button";

import { useNavigate, type NavigateFunction } from "react-router";

function handleRedirect (_notify: NotificationItem, path:string, navigate: NavigateFunction)
{
	markNotificationAsRead(notify, true, true);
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
		if (notify.type_enum === "TRIP") 
			{
			//title :Group invitation accepted
			//body :You are now a member of this group.
			// status :Joined
				if(notify.is_read === true)
				{
						return (<div className="flex items-center gap-2">
						<Button
							className="ml-auto  bg-transparent rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:bg-[var(--accent)] hover:text-white"
							onClick={() => handleRedirect(notify,`/trips/${notify.reference_id}`, navigate)}
						>
						View Trip
						</Button>
					</div>)
				}
			return (
			 
				<div className="flex  items-center gap-2">
				<Button
	
					className="ml-auto bg-transparent  rounded-full px-4 py-2 text-sm font-medium text-accent transition-all hover:bg-accent hover:text-white hover:cursor-pointer"
					onClick={() => handleRedirect(notify, `/trips/${notify.reference_id}`, navigate)}
				>
				View invitation
				</Button>

			</div>

			);
		}
		if (notify.type_enum === "FRIEND") 
		{
			return (
				<div className="flex items-center gap-2">
					<button
					className="ml-auto bg-transparent  rounded-full px-4 py-2 text-sm font-medium text-accent transition-all hover:bg-accent hover:text-white hover:cursor-pointer"
						
						onClick={() => handleRedirect(notify,`/profile/${notify.reference_id}`, navigate)}
					>
					 View friendship
					</button>

				</div>
			);
	}
}

export default renderNotificationActions;