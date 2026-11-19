import Loading from "@/components/common/Loading";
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



type ProfileTab = "trips" | "places" | "cities";

const PROFILE_TABS: { value: ProfileTab; label: string }[] = [
  { value: "trips", label: "Trips" },
  { value: "places", label: "Places Visited" },
  { value: "cities", label: "Cities Visited" },
];

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-lg font-bold leading-none">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

function ProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState<APIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>("trips");
  const { user: currUser } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await customFetch(`/users/${id}`);
        if (!cancelled) setData(res.data || null);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          showToast(
            err instanceof Error ? err.message : "Could not fetch profile",
            "error",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();
    // Ignore a slow response if the user navigates to another profile meanwhile
    return () => {
      cancelled = true;
    };
  }, [id, showToast]);

  if (loading) {
    return <Loading className="h-full" message="Loading User Profile" />;
  }

  if (!data) {
    return <Navigate to="/home" />;
  }

  const { profile, friendship, meta } = data;
  const isOwnProfile = String(currUser?.user_id) === id;
  const travelStyles = profile.travel_style ?? [];

  // Merge instead of rebuilding the object, so new fields on APIData are never dropped
  const patchData = (patch: Partial<APIData>) =>
    setData((prev) => (prev ? { ...prev, ...patch } : prev));

  return (
    <div className="flex h-full">
      <div className="flex-1 min-w-0 overflow-y-auto border-r">
        {/* Cover + avatar */}
        <div className="relative h-40 md:h-56 w-full bg-linear-to-br from-primary/25 via-muted to-secondary">
          <div className="absolute -bottom-14 left-4 md:-bottom-[4.5rem] md:left-6 size-28 md:size-36 overflow-hidden rounded-full border-4 border-background bg-background shadow-md">
            <img
              src={profile.image_url || "/default.png"}
              referrerPolicy="no-referrer"
              className="size-full object-cover"
              alt={profile.full_name}
            />
          </div>
        </div>

        {/* Identity + actions */}
        <div className="px-4 md:px-6 pt-16 md:pt-20 pb-6 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2 min-w-0">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight truncate">
              {profile.full_name}
            </h1>

            {profile.country && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Globe2 size={16} />
                <span>{profile.country}</span>
              </div>
            )}

            {profile.bio && (
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-foreground/80">
                {profile.bio}
              </p>
            )}

            <div className="mt-3 flex items-center gap-5">
              <Stat value={meta?.total_friends ?? "-"} label="Friends" />
              <span className="h-4 w-px bg-border" aria-hidden="true" />
              <Stat value={meta?.total_trips ?? "-"} label="Trips" />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwnProfile ? (
              <EditProfileButton
                profile={profile}
                onChange={(p) => patchData({ profile: p })}
              />
            ) : (
              <FriendshipButton
                friendship={friendship}
                currUser={currUser as User}
                otherUser={id as string}
                onChange={(f: Friendship | null) => patchData({ friendship: f })}
              />
            )}
          </div>
        </div>

        {/* Travel style */}
        {travelStyles.length > 0 && (
          <section className="px-4 md:px-6 pb-6">
            <h2 className="text-sm font-bold text-muted-foreground">Travel style</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {travelStyles.map((style) => (
                <TravelStyleBadge key={style} style={style} />
              ))}
            </div>
          </section>
        )}

        {/* Tabs */}
        <section className="border-t px-4 md:px-6 pt-4 pb-8">
          <Tabs
            tabs={PROFILE_TABS}
            activeTab={activeTab}
            onChange={(value) => setActiveTab(value as ProfileTab)}
          />

          <div className="mt-4">
            {activeTab === "trips" && <TripsTab profileUserId={id!} />}
            {activeTab === "places" && <PlacesTabs profileUserId={id!} />}
            {activeTab === "cities" && <CitiesTab profileUserId={id!} />}
          </div>
        </section>
      </div>

      <aside className="w-1/4 max-md:hidden overflow-y-auto p-2 bg-background">
        <IncomingRequests  exclude={id}/>
      </aside>
    </div>
  );
}

export default ProfilePage;