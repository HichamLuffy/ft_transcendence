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
    <main className="bg-white h-screen max-w-[1500px] flex flex-col lg:flex-row mx-auto overflow-hidden">
  {isMobile ? <MobileSideBar /> : <DesktopSideBar />}

  <section className="flex flex-1 flex-col min-w-0 min-h-0">
    <section className="flex-1 overflow-y-auto">
      <Outlet />
    </section>
  </section>
</main>
  )
}

export default AppLayout