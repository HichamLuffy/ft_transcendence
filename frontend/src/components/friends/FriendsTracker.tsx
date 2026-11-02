import React, { useEffect } from "react";
import { Link } from "react-router";
import Button from "../common/Button";
import Tabs from "../common/Tabs";
import { sendFriendRequest, deleteFriendship } from "@/lib/friend-crud";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "../Loading";
import { Info } from "lucide-react";
import ButtonAreYouSure from "../common/ButtonAreYouSure";
import type { FriendshipItem } from "@/lib/dtos";
import { EmptyState } from "../common/EmptyState";



// function EmptyState({ message = "No results found" }: { message?: string }) {
//   return (
//     <div className="flex gap-2 flex-col h-full items-center justify-center p-6 text-center">
//       <div className="text-muted-foreground  flex items-center justify-center">
//         <Info size={28} />
//       </div>
//       <p className="text-sm font-medium text-muted-foreground">{message}</p>
//     </div>
//   );
// }

function FriendsTracker() {
  const [tab, setTab] = React.useState<
    "friends" | "requests" | "sent_requests"
  >("friends");
  const [loading, setLoading] = React.useState(false);
  const [friends, setFriends] = React.useState<FriendshipItem[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchFreinds = async () => {
      try {
        setLoading(true);
        let res;

        switch (tab) {
          case "friends":
            res = await customFetch("/friends", {
              headers: { "Content-Type": "application/json" },
            });
            break;
          case "requests":
            res = await customFetch("/friends/requests", {
              headers: { "Content-Type": "application/json" },
            });
            break;
          case "sent_requests":
            res = await customFetch("/friends/requests?direction=outgoing", {
              headers: { "Content-Type": "application/json" },
            });
            break;
        }

        if (!res.success) throw new Error(res.message);

        setFriends(res.data);

        // setFriends(prev => [...prev, {friend_id: "IIIJ", full_name: "Jhon", "id": 1, "image_url": "image"} ])
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Error fetching friends",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchFreinds();
  }, [showToast, tab]);

  const buttonAction = async (
    friendship: FriendshipItem,
    action: "add" | "remove",
  ) => {
    try {
      if (action == "add") {
        await sendFriendRequest(friendship.friend_id);
      } else {
        await deleteFriendship(friendship.id);
      }

      setFriends((prev) => prev.filter((f) => f.id != friendship.id));

      showToast(
        action == "add"
          ? "Friend added successfully"
          : "Friend removed/canceled successfully",
        "success",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Operation failed",
        "error",
      );
    }
  };

  if (loading) {
    return <Loading message="Loading friends" />;
  }
  return (
    <div className="mt-4 flex-1 space-y-3 p-1 md:pl-6">
      <div className="mb-6">
        <h3 className="text-2xl font-semibold">Manage Friends</h3>
        <p className="text-muted-foreground text-sm">
          Keep track of your friends, manage requests, and discover new people.
        </p>
      </div>
      <Tabs
        tabs={[
          { value: "friends", label: "Friends" },
          { value: "requests", label: "Recieved requests" },
          { value: "sent_requests", label: "Sent Requests" },
        ]}
        activeTab={tab}
        onChange={(value) =>
          setTab(value as "friends" | "requests" | "sent_requests")
        }
      />

      <div>
        {friends.length === 0 && (
          <EmptyState
            message={
              tab === "friends"
                ? "You don't have any friends yet."
                : tab == "requests"
                  ? "You don't have any friend requests."
                  : "You haven't sent any friend requests."
            }
          />
        )}
        {friends.map((f) => {
          return (
            <div
              key={f.id}
              className="flex  p-2 items-center justify-between bg-muted/5"
            >
              <div className="flex gap-2  items-center">
                <div className="h-12 w-12 rounded-full overflow-hidden">
                  <img
                    src={f.image_url || "/default.png"}
                    alt="friend"
                    className="object-cover h-full h-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="-space-y-2">
                  <p>{f.full_name}</p>
                  <div>
                    <Link
                      to={`/profile/${f.friend_id}`}
                      className=" text-xs text-primary rounded-sm underline"
                    >
                      view profile
                    </Link>
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                {tab == "friends" ? (
                  <ButtonAreYouSure
                    size={"sm"}
                    variant={"outline"}
                    className="text-destructive border-destructive"
                    onClick={() => buttonAction(f, "remove")}
                    description={"This action cannot be undone. To be friends again, you will need to send a new request. Do you want to proceed?"}
                    title={`Remove ${f.full_name} from friends list?`}
                  >
                   Unfriend
                  </ButtonAreYouSure>
                ) : tab == "requests" ? (
                  <>
                    <Button
                      size={"sm"}
                      variant={"danger"}
                      onClick={() => buttonAction(f, "remove")}
                    >
                      Reject
                    </Button>
                    <Button
                      size={"sm"}
                      variant={"outline"}
                      onClick={() => buttonAction(f, "add")}
                    >
                      Approve
                    </Button>
                  </>
                ) : (
                  <Button
                    size={"sm"}
                    variant={"outline"}
                    onClick={() => buttonAction(f, "remove")}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* <div>
        <pre>{JSON.stringify(friends, null, 4)}</pre>
      </div> */}
    </div>
  );
}

export default FriendsTracker;
