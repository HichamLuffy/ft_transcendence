import Tabs from "@/components/common/Tabs";
import React, { useEffect } from "react";

import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import { Link } from "react-router";
import Button from "@/components/common/Button";
import { deleteFriendship, sendFriendRequest } from "@/lib/friend-crud";
import { Search } from "lucide-react";
import MiniSearchFunctionality from "@/components/friends/MiniSearchFunctionality";

interface FriendshipItem {
  friend_id: string;
  id: number;
  image_url: string | null;
  full_name: string;
}

function Friends() {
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
    <main className="flex h-full">
      <div className="mt-4 flex-1 space-y-3">
        <h3 className="text-4xl font-semibold">Manage Friends</h3>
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
            <div className="text-sm text-secondary-foreground p-1">
              {tab == "friends"
                ? "You don't have any friends yet."
                : tab == "requests"
                  ? "You don't have any friend requests."
                  : "You haven't sent any friend requests."}
            </div>
          )}
          {friends.map((f) => {
            return (
              <div
                key={f.id}
                className="flex  p-2 items-center justify-between"
              >
                <div className="flex gap-2  items-center">
                  <div className="h-12 w-12 rounded-md overflow-hidden">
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
                    <Button
                      size={"sm"}
                      variant={"danger"}
                      onClick={() => buttonAction(f, "remove")}
                    >
                      Unfriend
                    </Button>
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
                      variant={"danger"}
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

      <div className="p-1 border-l w-1/4">

          <MiniSearchFunctionality />
      </div>
    </main>
  );
}

export default Friends;
