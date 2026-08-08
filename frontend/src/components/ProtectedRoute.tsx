import { useAuth } from '@/providers/AuthProvider'
import React from 'react'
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
        return <Navigate to={"/auth/login"} state={{from: location }} replace/>
    }
  return (
    <Outlet/>
  )
}

export default ProtectedRoute