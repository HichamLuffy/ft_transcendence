import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Link } from "react-router";
import { customFetch } from "@/lib/utils";
import type {  FriendshipItem } from "@/lib/dtos";
// import { preview } from "vite";



export function IncomingRequests() {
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
    }
      fetchRequests()

  }, []);

  return (
    <div className="p-2 rounded-sm">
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
          <div key={request.id} className="flex items-center justify-between ">
            <div className="flex items-center gap-2">
              <img
                src={request.image_url || "/default.png"}
                alt={request.full_name}
                
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm">{request.full_name}</span>
            </div>
            <div className="flex gap-1">
              <button  onClick={async ()=> {
                setRequests(prev => prev.filter((r => r.id != request.id)))
              }} className="p-1 text-sm transition-colors ease-in-out h-8 aspect-square rounded-full hover:bg-primary/20 text-primary hover:border border-primary flex items-center justify-center">
                <Check size={16} />{" "}
              </button>
              <button className="p-1 text-sm h-8 transition-colors ease-in aspect-square rounded-full hover:bg-destructive/20 text-destructive hover:border border-destructive flex items-center justify-center">
                <X size={16} />{" "}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
