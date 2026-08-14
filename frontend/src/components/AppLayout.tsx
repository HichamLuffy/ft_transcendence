import { useMobile } from '@/hooks/useMobile'
import { MapPin } from 'lucide-react'
import { Outlet } from 'react-router'
import DesktopSideBar from './DesktopSideBar'
import MobileSideBar from './MobileSideBar'
import UserNavbar from './UserNavbar'

function AppLayout() {
  const isMobile = useMobile()
  return (
    <main className='flex h-screen overflow-hidden max-w-[1500px] mx-auto -x border-muted shadow-xs'> {/* Changed min-h-screen to h-screen and added overflow-hidden */}
      {
        isMobile ? <MobileSideBar />: <DesktopSideBar />
      }
      <section className='flex-1 flex flex-col overflow-y-auto'> {/* Added flex flex-col and overflow-y-auto */}
        <div className='border-b bg-muted/50 flex justify-end md:justify-between p-4'>
          {!isMobile && (<nav>links by hicham desktop</nav>)}
          <UserNavbar />
        </div>
        <section className='flex-1'>
          <Outlet  />
        </section>
      </section>
    </main>
  )
}

export default AppLayout