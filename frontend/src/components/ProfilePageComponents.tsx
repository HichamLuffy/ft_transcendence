import { useEffect, useState } from "react";
import { Link } from "react-router";
import { customFetch } from "@/lib/utils";
import type {  FriendshipItem } from "@/lib/dtos";
import PendingUserRow from "./common/PendingUserRow";
import { deleteFriendship, sendFriendRequest } from "@/lib/friend-crud";
// import { preview } from "vite";



export function IncomingRequests({exclude}: {exclude?: string}) {
  const [requests, setRequests] = useState<FriendshipItem[]>([])
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await customFetch("/friends/requests")

        setRequests(data.data)
        

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        // empty-block

      }
      finally{
        if (exclude)
          setRequests(r => r.filter(f => f.friend_id != exclude))
      }
    }
      fetchRequests()

  }, [exclude]);

  async function friendRequestAction (request: FriendshipItem, accept: boolean) {
    if (accept)
      await sendFriendRequest(request.friend_id)
    else
      await deleteFriendship(request.id)

    setRequests((prev) => prev.filter((item) => item.id !== request.id))
  }

  return (
    <div className="p-4  border bg-white rounded-lg">
      <div className="flex justify-between">
        <h5 className="font-semibold text-lg">Pending requests</h5>{" "}
        <Link to={"/friends"} className="text-primary underline block">
          view all
        </Link>
        {/* {JSON.stringify(requests)} */}
      </div>
      {requests.length === 0 && (<p>No pending requests!</p>)}
      <div className="flex flex-col gap-2 mt-2">
        {requests.map((request) => (
          <PendingUserRow
            key={request.id}
            userId={request.friend_id}
            imageUrl={request.image_url}
            onAccept={() => friendRequestAction(request, true)}
            onDecline={() => friendRequestAction(request, false)}
            fullName={request.full_name}            
          />
        ))}
      </div>
    </div>
  );
}
