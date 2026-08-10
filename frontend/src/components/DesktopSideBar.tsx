import { LogOutIcon, MapPin } from "lucide-react";
import { Link } from "react-router";
import Button from "./common/Button";
import { useAuth } from "@/providers/AuthProvider";

export default function DesktopSideBar() {
  const { user, logout } = useAuth()

  return (
    <aside className='flex flex-col h-full w-2xs shrink-0 bg-muted/50 border-r p-4'>
      <div className='text-primary font-bold  text-3xl p-2 text-center'>
        Waypoint
      </div>

      <div className='flex flex-col gap-8 mt-6'>
        <div>
          <p className='text-muted-foreground text-sm'>Online friends</p>
          <div className='flex flex-wrap gap-2 mt-2'>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div key={idx} className='relative w-10 h-10'>
                <div className='bg-accent overflow-hidden w-full h-full flex items-center justify-center rounded-full text-sm font-medium'>
                  <img src='/default.png' alt="" className='w-full h-full object-cover' />
                </div>
                <span className='absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-muted' />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className='text-muted-foreground text-sm'>Shortcuts</p>
          <div className='mt-2'>
            <Link
              to="/trips"
              className='flex items-center gap-2 text-primary p-2 bg-secondary/50 border rounded-sm hover:bg-secondary/80 transition-colors'
            >
              <MapPin className='w-4 h-4' /> <h5>My trips</h5>
            </Link>
          </div>
        </div>
      </div>

      <div className='mt-auto pt-4 border-t flex items-center gap-2'>
        <div className='w-8 h-8 rounded-full overflow-hidden shrink-0 bg-accent'>
          <img
            src={user?.image_url || "/default.png"}
            alt=""
            className='w-full h-full object-cover'
          />
        </div>

        <p className='text-sm font-medium truncate flex-1 min-w-0'>
          {user?.full_name}
        </p>

        <Button
          variant={"ghost"}
          aria-label="Logout"
          onClick={async () => await logout()}
          className='shrink-0  text-destructive  hover:text-destructive 
          border p-2 hover:border-destructive'
        >
          <LogOutIcon size={18} />
        </Button>
      </div>
    </aside>
  )
}