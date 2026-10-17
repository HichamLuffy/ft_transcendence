import {
  Bell,
  Bookmark,
  Plane,
  MessageCircle,
  Users2,
  User,
  Search,
  Home,
  LogOut,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import Button from "./common/Button";
import { useAuth } from "@/providers/AuthProvider";
import CreateTripForm from '@/components/trips/CreateTripForm'
import { useEffect, useState } from "react";
import { customFetch } from "@/lib/utils";

const shortcuts = [
  { to: "/messages", label: "Messages", icon: MessageCircle, badge: 5 },
  { to: "/Trips", label: "Trips", icon: Plane },
  { to: "/notifiacations", label: "Notifications", icon: Bell, badge: 1 },
  { to: "/friends", label: "Friends", icon: Users2 },
  { to: "/bucket_list", label: "Bucket list", icon: Bookmark },
];

export default function DesktopSideBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [unreads, setUnreads] = useState(0)

  useEffect(()=>{
    async function getUnreads (){
      try{
        const res = await customFetch("/chat/unreads")
        setUnreads(res.data);
      }
      catch{
        console.log("failed to get unreads")
      }
    }
    getUnreads()
  })

  const isActiveLink = (start: string) => {
    return location.pathname.startsWith(start);
  };
  const [createTripOpen, setCreateTripOpen] = useState(false)

  return (
    <aside className="flex flex-col h-full w-2xs shrink-0  border-r p-2 bg-[#f8fafc]">
      {/* LOGO */}
      <div className="w-4/5 mx-auto">
        <img
          src="/logo-figma.png"
          className="w-full h-full object-cover"
          alt=""
        />
      </div>

      <div className="flex flex-col gap-10 mt-6">
        <div>
          <p className="text-muted-foreground text-base">Online friends</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="relative w-10 h-10">
                <div className="bg-accent overflow-hidden w-full h-full flex items-center justify-center rounded-full text-sm font-medium">
                  <img
                    src="/default.png"
                    referrerPolicy="no-referrer"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-muted" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-muted-foreground text-base">Shortcuts</p>
          <div className="mt-2 space-y-1">
            <Link
              to="/home"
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
              to="/search"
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
              to={"/notifiacations"}
              className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/notifiacations")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                }`}
            >
              <div className="flex items-center gap-2">
                <Bell
                  className={`w-6 h-6  group-hover:text-[var(--accent-deep)] ${isActiveLink("/notifiacations")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] transition-colors duration-200"
                    }`}
                />
                <h5 className="text-base">Notifications</h5>
              </div>
              <div className="bg-[#A8CFFF] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>1</h6>
              </div>
            </Link>
            <Link
              to={"/messages"}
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
              {unreads > 0 && (
                <div className="bg-[#A8CFFF] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                  <h6>{unreads}</h6>
                </div>
              )}
            </Link>
            <Link
              to="/Trips"
              className={`group flex items-center gap-2 justify-between px-4 py-3 rounded-full transition-colors ${isActiveLink("/Trips")
                  ? "bg-[var(--tint)] text-foreground font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                }`}
            >
              <div className="flex items-center gap-3">
                <Plane
                  className={`w-6 h-6 transition-colors duration-200 ${isActiveLink("/Trips")
                      ? "text-[var(--accent-deep)]"
                      : "text-[var(--accent-light)] group-hover:text-[var(--accent-deep)]"
                    }`}
                />
                <h5 className="text-base">Trips</h5>
              </div>
            </Link>



            <Link
              to={"/friends"}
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

            {/* {shortcuts.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 p-2 rounded-sm transition-colors ${
                    isActive
                      ? "bg-secondary text-black font-medium"
                      : "text-muted-black hover:bg-secondary/50 hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" style={{ color: "#A8CFFF" }} />
                  <h5>{label}</h5>
                </Link>
              );
            })} */}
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
      <div className="mt-auto group p-2 border rounded-full flex items-center gap-2 bg-muted/50">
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
      {/* Create Trip Modal */}
      <CreateTripForm
        open={createTripOpen}
        onClose={() => setCreateTripOpen(false)}
      />
    </aside>
  );
}
