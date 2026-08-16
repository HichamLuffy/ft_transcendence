import { useToast } from '@/providers/ToastProvider'
import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

function AuthEventHandler() {
    const { showToast } = useToast()
    const location = useLocation()
    const navigate = useNavigate()



    useEffect(() => {
        const handler = () => {
            showToast("Please login first")
            navigate("/auth/login", { state: { from: location }, replace: true })
        }
        window.addEventListener("auth:unauthorized", handler)
        return () => window.removeEventListener("auth:unauthorized", handler)
    }, [location, navigate, showToast])

    return null
}

export default AuthEventHandler