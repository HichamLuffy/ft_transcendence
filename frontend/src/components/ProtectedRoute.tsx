import { useAuth } from '@/providers/AuthProvider'
import { Navigate, Outlet, useLocation } from 'react-router'
import Loading from './Loading'

function ProtectedRoute() {
    const {user, loading} = useAuth()
    const location = useLocation()

  
    

    if (loading){
        return (
            <Loading />
        )
    }

    if (!user){
        return <Navigate to={"/auth/login?from=p_route"} state={{from: location }} replace/>
    }
    if (user.need_otp){
        return <Navigate to={"/auth/otp"} state={{from: location }} replace/>
    }
  return (
    <Outlet/>
  )
}

export default ProtectedRoute