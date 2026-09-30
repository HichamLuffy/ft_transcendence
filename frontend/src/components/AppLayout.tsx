import { useMobile } from '@/hooks/useMobile'
import { Navigate, Outlet } from 'react-router'
import DesktopSideBar from './DesktopSideBar'
import MobileSideBar from './MobileSideBar'
import { useEffect } from 'react'

function AppLayout() {
  const isMobile = useMobile()


 if (localStorage.getItem("need_onboarding") === "true") {
      return <Navigate to={"/onboarding"} />
    }

  return (
    <main className="bg-white flex h-screen max-w-[1500px] mx-auto overflow-hidden ">

      {isMobile ? <MobileSideBar /> : <DesktopSideBar />}

      <section className="flex flex-1 flex-col overflow-y-auto">

        {/* <header className="flex items-center justify-end border-b bg-background/50 p-4 md:justify-between">
        <div className='flex gap-2'>

        </div>
          <div className="flex items-center gap-3">
            <UserNavbar />

            
          </div>

        </header> */}

        <section className="flex-1">
          <Outlet />
        </section>

      </section>
    </main>
  )
}

export default AppLayout