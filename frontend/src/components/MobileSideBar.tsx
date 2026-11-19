
import {
  Bell,
  Bookmark,
  CalendarDays,
  MessageCircle,
  Users2,
  User,
  Search,
  Home,
  LogOut,
  Menu,
} from "lucide-react";
import { Link, useLocation } from 'react-router';
import Button from "./common/Button";
import { useAuth } from "@/providers/AuthProvider";
import CreateTripForm from '@/components/trips/CreateTripForm'
import { useEffect, useState } from "react";
import { customFetch } from "@/lib/utils";
import type { FriendshipItem } from "@/lib/dtos";
import { useChatNotif } from "../providers/ChatNotifiProvider";
import { useWebSocket } from "@/providers/WebSocketProvider";


export default function MobileSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  // const [unreads, setUnreads] = useState(0)
  const [onlineFriends, setOnlineFriends] = useState<FriendshipItem[]>([])
  const { total_unread_messages } = useChatNotif()
  const [open, setOpen] = useState(false)
  const [createTripOpen, setCreateTripOpen] = useState(false)
  const { lastNotification } = useWebSocket()
  const [NumberunreadNotifications, setNumberUnreadNotifications] = useState(0)

  const isNotificationsPage = location.pathname.startsWith("/notifications");

  useEffect(() => {
    if (isNotificationsPage) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNumberUnreadNotifications(0);
    }
  }, [isNotificationsPage]);

  useEffect(() => {
    if (!lastNotification || isNotificationsPage) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNumberUnreadNotifications((prev) => prev + 1);
  }, [lastNotification]);

  const handleNavigation = () => {
    setOpen(false);
  }

  useEffect(() => {
    const fetchOnline = async () => {
      customFetch("/friends/online").then((res) => setOnlineFriends(res.data))
    }

    fetchOnline()
  }, [])

  const isActiveLink = (start: string) => {
    return location.pathname.startsWith(start);
  };


  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 w-full shrink-0 items-center justify-between border-b bg-[#f8fafc] px-4">
        <Button
          variant="ghost"
          onClick={() => setOpen(true)}
          aria-label="Open Menu"
        >
          <Menu size={24} />
        </Button>

        <Link to="/home" className="h-10 w-28">
          <img
            src="/logo-figma.png"
            alt="Waypoint"
            className="h-full w-full object-contain"
          />
        </Link>

        <div className="w-9" />
      </header>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/30"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-3/4 max-w-xs flex-col overflow-y-auto border-r bg-[#f8fafc] p-3 transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="w-4/5 mx-auto">
          <img
            src="/logo-figma.png"
            className="w-full h-full object-cover"
            alt=""
          />
        </div>

        <div className="flex flex-col gap-10 mt-6">
          <div hidden={onlineFriends.length === 0}>
            <p className="text-muted-foreground text-base">Online friends</p>
            <div className="flex overflow-x-auto gap-2 mt-2 scrollbar-thumb-gray-300 scrollbar-thin">
              {onlineFriends.map((f) => (
                <Link
                  to={`/profile/${f.friend_id}`}
                  key={f.friend_id}
                  onClick={handleNavigation}
                  className="relative w-10 h-10 shrink-0"
                >
                  <div className="bg-accent overflow-hidden w-full h-full flex items-center justify-center rounded-full text-sm font-medium">
                    <img
                      src={f.image_url || "/default.png"}
                      referrerPolicy="no-referrer"
                      alt={f.full_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-muted" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-muted-foreground text-base">Shortcuts</p>
            <div className="mt-2 space-y-1">
              <Link
                to="/home"
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/home")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Home
                    className={`w-6 h-6 transition-colors duration-200 ${isActiveLink("/home")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] group-hover:text-[var(--accent-deep)]"
                      }`}
                  />
                  <h5 className="text-base">Home</h5>
                </div>
              </Link>
              <Link
                to="/calendar"
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/calendar")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <CalendarDays
                    className={`w-6 h-6 transition-colors duration-200 ${isActiveLink("/calendar")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] group-hover:text-[var(--accent-deep)]"
                      }`}
                  />
                  <h5 className="text-base">Calendar</h5>
                </div>
              </Link>
              <Link
                to="/search"
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/search")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Search
                    className={`w-6 h-6 transition-colors duration-200 ${isActiveLink("/search")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] group-hover:text-[var(--accent-deep)]"
                      }`}
                  />
                  <h5 className="text-base">Search</h5>
                </div>
              </Link>
              <Link
                to={"/notifications"}
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/notifications")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Bell
                    className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink("/notifications")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                      }`}
                  />
                  <h5 className="text-base">Notifications</h5>
                </div>
                <div hidden={NumberunreadNotifications == 0} className="bg-[#E85D5D] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                  <h6>{NumberunreadNotifications}</h6>
                </div>
              </Link>
              <Link
                to={"/messages"}
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/messages")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <MessageCircle
                    className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink("/messages")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                      }`}
                  />
                  <h5 className="text-base">Messages</h5>
                </div>
                {total_unread_messages > 0 && (
                  <div className="bg-[#E85D5D] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                    <h6>{total_unread_messages}</h6>
                  </div>
                )}
              </Link>
              <Link
                to={"/friends"}
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/friends")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Users2
                    className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink("/friends")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                      }`}
                  />
                  <h5 className="text-base">Friends</h5>
                </div>
                {/* <div className="bg-  text-destructive- rounded h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>18</h6>
              </div> */}
              </Link>

              <Link
                to={"/bucket_list"}
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/bucket_list")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Bookmark
                    className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink("/bucket_list")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                      }`}
                  />
                  <h5 className="text-base">Bucket list</h5>
                </div>
                {/* <div className="bg-  text-destructive- rounded h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>4</h6>
              </div> */}
              </Link>
              <Link
                to={`/profile/${user?.user_id}`}
                onClick={handleNavigation}
                className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink(`/profile/${user?.user_id}`)
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <User
                    className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink(`/profile/${user?.user_id}`)
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                      }`}
                  />

                  <h5 className="text-base">Profile</h5>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* create new Trip */}
        <div className="flex justify-center m-2.5">
          <Button
            className="p-6 px-20 font-bold"
            shape="pill"
            onClick={() => {
              setCreateTripOpen(true)
            }}
          >
            <h4 className="text-base">Create Trip</h4>
          </Button>
        </div>

        {/* The bottom section */}
        <div className="mt-auto">
          <div className="mt-4 group p-2 border rounded-full flex items-center gap-2 bg-muted/50">
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-accent">
              <img
                src={user?.image_url || "/default.png"}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-sm font-medium truncate flex-1 min-w-0">
              {user?.full_name}
            </p>

            <Button
              variant={"ghost"}
              aria-label="Logout"
              onClick={async () => await logout()}
              className="shrink-0 rounded-full text-destructive hover:text-destructive group-hover:border flex gap-2 hover:bg-destructive/5"
            >
              <span className="max-w-0 overflow-hidden opacity-0 whitespace-nowrap transition-all duration-300 ease-in-out group-hover:max-w-xs group-hover:opacity-100">
                Sign Out
              </span>
              <LogOut size={18} />
            </Button>
          </div>
          <div className="flex justify-center gap-5 mt-1">
            <Link
              to={"/legals/privacy-policy"}
              className="underline text-muted-foreground text-[10px]"
            >
              Privacy Policy
            </Link>
            <Link
              to={"/legals/terms-of-usage"}
              className="underline text-muted-foreground text-[10px]"
            >
              Terms of usage
            </Link>
          </div>
        </div>
        {/* Create Trip Modal */}
        <CreateTripForm
          open={createTripOpen}
          onClose={() => setCreateTripOpen(false)}
        />
      </aside>

      {/* <CreateTripForm
        open={createTripOpen}
        onClose={() => setCreateTripOpen(false)}
      /> */}
    </>
  );
}

