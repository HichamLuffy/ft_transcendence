import { Outlet } from 'react-router'

function AuthLayout() {
  return (
    <main className="relative   h-screen overflow-hidden flex items-center justify-center md:p- ">
      {/* <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage: 'radial-gradient(var(--primary) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      /> */}

      <div className="relative z-10 w-full">
        <Outlet />
      </div>

      <div className="absolute bottom-6 
      left-0 right-0 text-center flex justify-center gap-10 underline text-sm text-gray-500 z-10">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of usages</a>
      </div>
    </main>
  )
}

export default AuthLayout