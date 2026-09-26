import {
  Bell,
  Bookmark,
  BookMarkedIcon,
  LogOutIcon,
  Luggage,
  MapPin,
  Plane,
  MessageCircle,
  Save,
  Users2,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import Button from "./common/Button";
import { useAuth } from "@/providers/AuthProvider";

const shortcuts = [
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/bucket-list", label: "Bucket list", icon: Bookmark },
];

export default function DesktopSideBar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActiveLink = (start: string) => {
    return location.pathname.startsWith(start);
  };

  return (
    <aside className="flex flex-col h-full w-2xs shrink-0  border-r p-2 bg-[#FCFDFD]">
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
              to={"/messages"}
              className={`group flex items-center gap-2 justify-between p-2 rounded-sm transition-colors ${
                isActiveLink("/messages")
                  ? "bg-secondary text-black font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <MessageCircle
                  className="w-5 h-5 text-[var(--accent-light)] transition-colors duration-200 group-hover:text-[var(--accent-deep)]"
                />
                <h5>Messages</h5>
              </div>
              <div className="bg-[#A8CFFF] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>5</h6>
              </div>
            </Link>
            <Link
              to={"/Trips"}
              className={`group flex items-center gap-2 justify-between p-2 rounded-sm transition-colors ${
                isActiveLink("/Trips")
                ? "bg-secondary text-black font-medium"
                : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
              }`}
            >
              <div className="flex -tems-center gap-2">
                <Plane className="w-5 h-5 text-[var(--accent-light)] transition-colors duration-200 group-hover:text-[var(--accent-deep)]"/>
                <h5>Trips</h5>
              </div>
            </Link>

            <Link
              to={"/notifiacations"}
              className={`group flex items-center gap-2 justify-between p-2 rounded-sm transition-colors ${
                isActiveLink("/notifiacations")
                  ? "bg-secondary text-black font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bell
                  className="w-5 h-5 text-[var(--accent-light)] transition-colors duration-200 group-hover:text-[var(--accent-deep)]"
                />
                <h5>Notifications</h5>
              </div>
              <div className="bg-[#A8CFFF] text-destructive-foreground rounded-full h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>1</h6>
              </div>
            </Link>

             <Link
              to={"/friends"}
              className={`group flex items-center gap-2 justify-between p-2 rounded-sm transition-colors ${
                isActiveLink("/friends")
                  ? "bg-secondary text-black font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Users2
                  className="w-5 h-5 text-[var(--accent-light)] transition-colors duration-200 group-hover:text-[var(--accent-deep)]"
                />
                <h5>Friends</h5>
              </div>
              {/* <div className="bg-  text-destructive- rounded h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>18</h6>
              </div> */}
            </Link>

            <Link
              to={"/bucket_list"}
              className={`group flex items-center gap-2 justify-between p-2 rounded-sm transition-colors ${
                isActiveLink("/bucket_list")
                  ? "bg-secondary text-black font-medium"
                  : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bookmark
                  className="w-5 h-5 text-[var(--accent-light)] transition-colors duration-200 group-hover:text-[var(--accent-deep)]"
                />
                <h5>Bucket list</h5>
              </div>
              {/* <div className="bg-  text-destructive- rounded h-5 aspect-square flex items-center justify-center text-xs ">
                <h6>4</h6>
              </div> */}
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

      {/* The bottom section */}
      <div className="mt-auto pt-4 border-t flex items-center gap-2">
        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-accent">
          <img
            src={user?.image_url || "/default.png"}
            alt=""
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
          className="shrink-0  text-destructive  hover:text-destructive 
          "
        >
          <LogOutIcon size={18} />
        </Button>
      </div>
    </aside>
  );
}
