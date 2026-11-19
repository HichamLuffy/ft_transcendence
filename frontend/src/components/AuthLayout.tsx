import { Link, Outlet } from 'react-router'

function AuthLayout() {
  return (
    <main className="relative   h-screen overflow-hidden flex items-center justify-center md:p- ">

      <div className="relative z-10 w-full">
        <Outlet />
      </div>

      <div className="absolute bottom-6 
      left-0 right-0 text-center flex justify-center gap-10 underline text-sm text-gray-500 z-10">
        <Link to="/legals/privacy-policy">Privacy Policy</Link>
        <Link to="/legals/terms-of-usage">Terms of usages</Link>
      </div>
    </main>
  )
}

export default AuthLayout