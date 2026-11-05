import Loading from "@/components/Loading";
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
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

import type { Friendship, APIData } from "@/lib/dtos";
import PlacesTabs from "@/components/places/placesTab";
import CitiesTab from "@/components/cities/citiesTab";
import TravelStyleBadge from "@/components/common/TravelStyleBadge";




export function FriendshipButton({
  friendship,
  currUser,
  otherUser,
  onChange,
  iconOnly = false,
}: {
  friendship: Friendship | null;
  currUser: User;
  otherUser: string;
  onChange: (f: Friendship | null) => void;
  iconOnly?: boolean;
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
        size="sm"
        onClick={async () => await addFriend("send")}
        disabled={loading}
        title="Add friend"
        className={cn(
          "border flex items-center justify-center rounded-full",
          iconOnly ? "h-8 w-8 p-0" : "gap-2"
        )}
        variant="primary"
      >
        <UserPlus size={16} />
        {!iconOnly && <span>Add friend</span>}
      </Button>
    );
  else if (friendship.status === "pending") {
    if (currUser.user_id == friendship.requester_id)
      return (
        <Button
          size="sm"
          disabled={loading}
          onClick={async () => await removeFriend("cancel")}
          title="Cancel request"
          className={cn(
            "border flex items-center justify-center rounded-full",
            iconOnly ? "h-8 w-8 p-0" : "gap-2"
          )}
          variant="secondary"
        >
          <UserX size={16} />
          {!iconOnly && <span>Cancel request</span>}
        </Button>
      );
    else {
      return (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            disabled={loading}
            onClick={async () => await removeFriend("reject")}
            title="Reject"
            className={cn(
              "border flex items-center justify-center rounded-full",
              iconOnly ? "h-8 w-8 p-0" : "gap-2"
            )}
            variant="danger"
          >
            <Minus size={16} />
            {!iconOnly && <span>Reject</span>}
          </Button>
          <Button
            size="sm"
            onClick={async () => await addFriend("accept")}
            disabled={loading}
            title="Accept"
            className={cn(
              "border flex items-center justify-center rounded-full",
              iconOnly ? "h-8 w-8 p-0" : "gap-2"
            )}
            variant="secondary"
          >
            <Check size={16} />
            {!iconOnly && <span>Accept</span>}
          </Button>
        </div>
      );
    }
  } else {
    return (
      <div className="flex items-center gap-1.5">
        <ButtonAreYouSure
          size="sm"
          disabled={loading}
          onClick={async () => await removeFriend("undfriend")}
          title="Unfriend"
          className={cn(
            "border flex items-center justify-center rounded-full",
            iconOnly ? "h-8 w-8 p-0" : "gap-2"
          )}
          variant="danger"
          description={
            "This action cannot be undone. To be friends again, you will need to send a new request. Do you want to proceed?"
          }
        >
          <UserMinus2 size={16} />
          {!iconOnly && <span>Unfriend</span>}
        </ButtonAreYouSure>
        <Link
          to={`/messages/${friendship.conversation_id || ""}`}
          title="Chat"
          className={cn(
            "flex items-center justify-center bg-muted border rounded-full transition-colors hover:bg-muted/80",
            iconOnly ? "h-8 w-8 p-0" : "gap-2 py-1 px-4 text-sm"
          )}
        >
          <MessageCircle size={16} />
          {!iconOnly && <span>Chat</span>}
        </Link>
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
  const [activeTab, setActiveTab] = useState<"trips" | "places" | "cities">("trips");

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
            className="w-full h-48 md:h-64 relative bg-secondary bg-linear-to-t from-secondary to-muted"
            // style={{
            //   backgroundImage: "url('https://cdn.intra.42.fr/coalition/cover/73/BiosBG.jpg')",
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
                <span className="font-bold">{data.meta?.total_friends ?? "-"}</span> Friends •{" "}
                <span className="font-bold">{data.meta?.total_trips ?? "-"}</span> Trips •{" "}
                <span className="font-bold">{data.meta?.total_places ?? "-"}</span> Places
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
                        meta: prev.meta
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
                        meta: prev.meta
                      };
                    });
                  }}
                />
              )}
            </div>
          </div>

          <div className="p-1 md:p-4" hidden={!data.profile.travel_style}>
            <h6 className="font-bold text-muted-foreground text-sm">Travel style</h6>
            <div className="flex gap-1 mt-2">
              {data.profile.travel_style?.map((style) => (
                <TravelStyleBadge key={style} style={style} />
              ))}
            </div>
          </div>

          <div className="mt-4   md:p-6">
            <Tabs
              tabs={[
                { value: "trips", label: "Trips" },
                { value: "places", label: "Places Visited" },
                { value: "cities", label: "Cities Visited" },
              ]}
              activeTab={activeTab}
              onChange={(value) => setActiveTab(value as "trips" | "places")}
            />

            {activeTab === "trips" && <TripsTab profileUserId={id!} />}
            {activeTab === "places" && <PlacesTabs profileUserId={id!} />}
            {activeTab === "cities" && <CitiesTab profileUserId={id!} />}
            
            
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
