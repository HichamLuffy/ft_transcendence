import Loading from "@/components/Loading";
import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router";
import { cn, customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import {
  Check,
  Globe2,
  MessageCircle,
  Minus,
  UserMinus2,
  UserPlus,
  UserX,
} from "lucide-react";
import Button from "@/components/common/Button";
import { useAuth, type User } from "@/providers/AuthProvider";
import { deleteFriendship, sendFriendRequest } from "@/lib/friend-crud";

import TripsTab from "@/components/trips/TripsTab";
import { EditProfileButton } from "@/components/EditProfileButton";

import Tabs from "@/components/common/Tabs";
import { IncomingRequests } from "@/components/ProfilePageComponents";
import ButtonAreYouSure from "@/components/common/ButtonAreYouSure";
import { TRAVEL_STYLE_MAP } from "@/lib/statics";
import StartChatting from "@/components/StartChatting";


export interface UserProfile {
  full_name: string;
  bio: string | null;
  image_url: string | null;
  country: string | null;
  travel_style: string[] | null;
}

export interface Friendship {
  id: number;
  status: string;
  requester_id: string;
  addresse_id: string;
}

interface APIData {
  profile: UserProfile;
  friendship: Friendship | null;
}

function FriendshipButton({
  friendship,
  currUser,
  otherUser,
  onChange,
}: {
  friendship: Friendship | null;
  currUser: User;
  otherUser: string;
  onChange: (f: Friendship | null) => void;
}) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const addFriend = async (option: "accept" | "send") => {
    try {
      setLoading(true);
      const res = await sendFriendRequest(otherUser);
      console.log(res.data);

      onChange(res.data as Friendship);
      showToast(
        option === "accept"
          ? "Request accepted successfuly"
          : "Request sent successfuly",
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "request failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const removeFriend = async (option: "reject" | "undfriend" | "cancel") => {
    try {
      setLoading(true);
      await deleteFriendship(friendship?.id as number);
      onChange(null);
      showToast(
        option === "reject"
          ? "Request has been rejected"
          : option === "cancel"
            ? "Request has been canceled"
            : "You are no longer friends",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "request failed", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!friendship)
    return (
      <Button
        onClick={async () => await addFriend("send")}
        disabled={loading}
        className="border flex items-center gap-2 rounded-full"
        variant="primary"
      >
        <UserPlus size={16} />
        <span>Add friend</span>
      </Button>
    );
  else if (friendship.status === "pending") {
    if (currUser.user_id == friendship.requester_id)
      return (
        <Button
          disabled={loading}
          onClick={async () => await removeFriend("cancel")}
          className="border flex items-center gap-2 rounded-full"
          variant="secondary"
        >
          <UserX size={16} />
          <span>Cancel request</span>
        </Button>
      );
    else {
      return (
        <div className="flex gap-2">
          <Button
            disabled={loading}
            onClick={async () => await removeFriend("reject")}
            className="border flex items-center gap-2 rounded-full"
            variant="danger"
          >
            <Minus size={16} />
            <span>Reject</span>
          </Button>
          <Button
            onClick={async () => await addFriend("accept")}
            disabled={loading}
            className="border flex items-center gap-2 rounded-full"
            variant="secondary"
          >
            <Check size={16} />
            <span>Accept</span>
          </Button>
        </div>
      );
    }
  } else {
    return (
      <div className="flex gap-2">
        <ButtonAreYouSure
          disabled={loading}
          onClick={async () => await removeFriend("undfriend")}
          className="border flex items-center gap-2 rounded-full"
          variant="danger"
          description={
            "This action cannot be undone. To be friends again, you will need to send a new request. Do you want to proceed?"
          }
          // title={`?`}
        >
          <UserMinus2 size={16} />
          <span>Unfriend</span>
        </ButtonAreYouSure>
        <Button
          className="border flex items-center gap-2 rounded-full"
          variant="secondary"
        >
          <MessageCircle size={16} />
          <span>Chat</span>
        </Button>
        <StartChatting user_id={otherUser} />
      </div>
    );
  }
}

function ProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState<APIData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user: currUser } = useAuth();
  const { showToast } = useToast();

  //! Hicham Part
  const [activeTab, setActiveTab] = useState<"trips" | "places">("trips");

  useEffect(() => {
    // console.log(currUser);

    const fetchUser = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await customFetch(`/users/${id}`);
        // console.log(res);

        setData(res.data || null);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Could not fetch profile",
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, showToast]);

  if (loading) {
    return <Loading className="h-full" message="Loading User Profile" />;
  }

  if (!data) {
    return <Navigate to="/home" />;
  }

  return (
    <div className="flex h-full">
      <div className="flex-1 border-r">
        <div className=" overflow-hidden">
          <div
            className="w-full h-48 md:h-64 relative bg-muted "
            // style={{
            //   backgroundImage: "url('https://loveincstatic.blob.core.windows.net/loveexploring/2020/Marrakech-full-guide/1Jemaa-el-Fna.jpg')",
            //   backgroundSize: 'cover',
            //   backgroundPosition: 'center',
            //   backgroundRepeat: 'no-repeat',
            // }}
          >
            <div className="w-28 h-28 md:w-36 md:h-36 overflow-hidden rounded-full border-4 border-background absolute -bottom-14 left-4 md:left-6  bg-background">
              <img
                src={data.profile.image_url || "/default.png"}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                alt={data.profile.full_name}
              />
            </div>
          </div>

          <div className="pt-16  md:pt-20 pb-6 px-4 md:px-6 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="max-w-sm flex flex-col gap-2">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-4">
                {data.profile.full_name}
              </h1>
              {data.profile.country && (
                <div className="flex items-center text-muted-foreground gap-1 text-sm">
                  <Globe2 size={16} />
                  <span>{data.profile.country}</span>
                </div>
              )}
              <p className="text-sm text-secondary-foreground">
                {data.profile.bio}
              </p>

              <div className="flex gap-2 text-sm">
                <span className="font-bold">{42}</span> Friends •{" "}
                <span className="font-bold">{42}</span> Trips •{" "}
                <span className="font-bold">{42}</span> Places
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currUser?.user_id == id ? (
                <EditProfileButton
                  profile={data.profile}
                  onChange={(p) => {
                    setData((prev) => {
                      if (!prev) return prev;
                      return {
                        profile: p,
                        friendship: prev.friendship,
                      };
                    });
                  }}
                />
              ) : (
                <FriendshipButton
                  friendship={data.friendship}
                  currUser={currUser as User}
                  otherUser={id as string}
                  onChange={(f: Friendship | null) => {
                    setData((prev) => {
                      if (!prev) return prev;
                      return {
                        profile: prev.profile,
                        friendship: f,
                      };
                    });
                  }}
                />
              )}
            </div>
          </div>

          <div className="p-1 md:p-4">
            <h6 className="font-bold text-muted-foreground text-sm">Travel style</h6>
            <div className="flex gap-1 mt-2">
              {data.profile.travel_style?.map((style) => (
                <span
                  className={cn(
                    "text-xs py-1 px-4 rounded-full block font-medium",
                  )}
                  style={{
                    backgroundColor: `color-mix(in srgb, ${TRAVEL_STYLE_MAP[style]?.color} 25%, transparent)`,
                    color: TRAVEL_STYLE_MAP[style]?.color,
                  }}
                >
                  {style}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4   md:p-6">
            <Tabs
              tabs={[
                { value: "trips", label: "Trips" },
                { value: "places", label: "Places Visited" },
              ]}
              activeTab={activeTab}
              onChange={(value) => setActiveTab(value as "trips" | "places")}
            />

            {activeTab === "trips" && <TripsTab profileUserId={id!} />}
            {activeTab === "places" && (
              <p className="text-muted-foreground text-sm">Coming soon.</p>
            )}
          </div>
        </div>
      </div>

      <div className="p-2 w-1/4 max-md:hidden">
        <IncomingRequests />
      </div>
    </div>
  );
}

export default ProfilePage;
