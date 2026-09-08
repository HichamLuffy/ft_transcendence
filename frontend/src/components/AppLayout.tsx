import { useMobile } from '@/hooks/useMobile'
import { MapPin } from 'lucide-react'
import { Outlet } from 'react-router'
import DesktopSideBar from './DesktopSideBar'
import MobileSideBar from './MobileSideBar'
import UserNavbar from './UserNavbar'
import DesktopNavLinks from './navigation/DesktopNavLinks'
import CreateMenu from './navigation/CreateMenu'

function AppLayout() {
  const isMobile = useMobile()
  return (
    <main className="flex h-screen max-w-[1500px] mx-auto overflow-hidden border-x border-muted shadow-xs">

      {isMobile ? <MobileSideBar /> : <DesktopSideBar />}

      <section className="flex flex-1 flex-col overflow-y-auto">

        <header className="flex items-center justify-end border-b bg-background/50 p-4 md:justify-between">
        <div className='flex gap-2'>
          {!isMobile && (
            <DesktopNavLinks />
            
          )}
          {!isMobile && (
              <CreateMenu />
            )}
        </div>
          <div className="flex items-center gap-3">
            <UserNavbar />

            
          </div>

        </header>

        <section className="flex-1">
          <Outlet />
        </section>

      </section>
    </main>
  )
}

export default AppLayout