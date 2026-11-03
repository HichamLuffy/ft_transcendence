import { useEffect, useState } from "react";
import {
  Bell,
  Bookmark,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  CalendarDays,
  Search,
  User,
  Users2,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import Button from "./common/Button";
import { useAuth } from "@/providers/AuthProvider";
import CreateTripForm from "@/components/trips/CreateTripForm";
import { customFetch } from "@/lib/utils";

function MobileSideBar() {
  const [open, setOpen] = useState(false);
  const [unreads, setUnreads] = useState(0);
  const [createTripOpen, setCreateTripOpen] = useState(false);

  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    async function getUnreads() {
      try {
        const res = await customFetch("/chat/unreads");
        if (!cancelled) setUnreads(res.data);
      } catch {
        console.log("Failed to get unreads");
      }
    }

    getUnreads();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const isActiveLink = (path: string) =>
    location.pathname.startsWith(path);

  const navItems = [
    { to: "/home", label: "Home", icon: Home },
    { to: "/calendar", label: "Calendar", icon: CalendarDays},
    { to: "/search", label: "Search", icon: Search },
    {
      to: "/notifiacations",
      label: "Notifications",
      icon: Bell,
      badge: 1,
    },
    {
      to: "/messages",
      label: "Messages",
      icon: MessageCircle,
      badge: unreads,
    },
    { to: "/friends", label: "Friends", icon: Users2 },
    { to: "/bucket_list", label: "Bucket list", icon: Bookmark },
    {
      to: `/profile/${user?.user_id}`,
      label: "Profile",
      icon: User,
    },
  ];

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
        className={`fixed inset-y-0 left-0 z-50 flex w-3/4 max-w-xs flex-col overflow-y-auto border-r bg-[#f8fafc] p-3 transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Button
          variant="ghost"
          onClick={() => setOpen(false)}
          aria-label="Close Menu"
          className="absolute right-2 top-2 rounded-full"
        >
          <X size={22} />
        </Button>

        <Link to="/home" className="mx-auto mt-5 block w-4/5">
          <img
            src="/logo-figma.png"
            alt="Waypoint"
            className="h-full w-full object-contain"
          />
        </Link>

        <div className="mt-8">
          <p className="text-base text-muted-foreground">
            Online friends
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="relative h-10 w-10">
                <div className="h-full w-full overflow-hidden rounded-full bg-accent">
                  <img
                    src="/default.png"
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[#f8fafc]" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <p className="text-base text-muted-foreground">Shortcuts</p>

          <nav className="mt-2 space-y-1">
            {navItems.map(({ to, label, icon: Icon, badge }) => {
              const active = isActiveLink(to);

              return (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={`group flex items-center justify-between rounded-full px-4 py-3 transition-colors ${
                    active
                      ? "bg-[var(--tint)] font-medium text-foreground"
                      : "text-muted-black hover:bg-[var(--tint)] hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-6 w-6 transition-colors ${
                        active
                          ? "text-[var(--accent-deep)]"
                          : "text-[var(--accent-light)] group-hover:text-[var(--accent-deep)]"
                      }`}
                    />
                    <span className="text-base">{label}</span>
                  </div>

                  {!!badge && badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A8CFFF] px-1 text-xs text-[#12304A]">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-5 flex justify-center">
          <Button
            className="w-full rounded-full py-5 font-bold"
            onClick={() => setCreateTripOpen(true)}
          >
            Create Trip
          </Button>
        </div>

        <div className="group mt-auto flex items-center gap-2 rounded-full border bg-muted/50 p-2">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-accent">
            <img
              src={user?.image_url || "/default.png"}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <p className="min-w-0 flex-1 truncate text-sm font-medium">
            {user?.full_name}
          </p>

          <Button
            variant="ghost"
            aria-label="Logout"
            onClick={async () => {
              setOpen(false);
              await logout();
            }}
            className="shrink-0 rounded-full text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <LogOut size={18} />
          </Button>
        </div>
      </aside>

      <CreateTripForm
        open={createTripOpen}
        onClose={() => setCreateTripOpen(false)}
      />
    </>
  );
}

export default MobileSideBar;