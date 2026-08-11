import { useAuth } from '@/providers/AuthProvider'
import React, { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import Loading from './Loading'
import { useToast } from '@/providers/ToastProvider'

function ProtectedRoute() {
    const {user, loading} = useAuth()
    const location = useLocation()
    const {showToast} = useToast()

     useEffect(() => {
        if (!loading && !user) {
            showToast("please log in first")
        }
    }, [loading, user])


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