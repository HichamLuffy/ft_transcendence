import Button from '@/components/common/Button'
import { customFetch } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { ArrowLeft } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'

const COOLDOWN_DURATION = 30
const STORAGE_KEY = 'otp_cooldown_expires'

function OTPPage() {
    const { user, reload, loading } = useAuth()
    const [otpCode, setOtpCode] = useState<string>("")
    const [cooldown, setCooldown] = useState<number>(0)
    const { showToast } = useToast()
    const navigate = useNavigate()
    const hasRequestedRef = useRef(false)

    const getRemainingTime = () => {
        const expiresAt = sessionStorage.getItem(STORAGE_KEY)
        if (!expiresAt) return 0
        const remaining = Math.ceil((parseInt(expiresAt, 10) - Date.now()) / 1000)
        return remaining > 0 ? remaining : 0
    }

    useEffect(() => {
        setCooldown(getRemainingTime())
    }, [])

    useEffect(() => {
        let timer: ReturnType<typeof setInterval>
        if (cooldown > 0) {
            timer = setInterval(() => {
                const remaining = getRemainingTime()
                setCooldown(remaining)
                if (remaining <= 0) {
                    sessionStorage.removeItem(STORAGE_KEY)
                    clearInterval(timer)
                }
            }, 1000)
        }
        return () => clearInterval(timer)
    }, [cooldown])

    async function requestOTP() {
        if (getRemainingTime() > 0) return
        try {
            const res = await customFetch("/users/me/otp/request", { method: 'POST' })

            if (!res.success) {
                throw new Error(res.message)
            }

            showToast("Check your email for a code")
            const expireTime = Date.now() + COOLDOWN_DURATION * 1000
            sessionStorage.setItem(STORAGE_KEY, expireTime.toString())
            setCooldown(COOLDOWN_DURATION)
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not finalize request", "error")
        }
    }

    async function validateOTP() {
        try {
            const res = await customFetch("/users/me/otp/verify", { 
                method: 'POST', 
                body: JSON.stringify({ otp: otpCode }), 
                headers: { 'Content-Type': 'application/json' } 
            })

            if (!res.success) {
                throw new Error(res.message)
            }

            sessionStorage.removeItem(STORAGE_KEY)
            await reload()
            navigate("/home")

        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not finalize request", "error")
        }
    }

    useEffect(() => {
        if (!hasRequestedRef.current) {
            hasRequestedRef.current = true
            if (getRemainingTime() === 0) {
                requestOTP()
            }
        }
    }, [])

    if (!loading && !user){
        return <Navigate to={"/auth/login"} />
    }

    return (
        <section className='p-2 md:p-6 max-w-xl mx-auto'>
            <Link to={"/auth/login"} className='flex text-sm items-center text-secondary-foreground w-fit py-1 px-2 bg-muted/30 border border-muted rounded mb-4'>
                <ArrowLeft size={16} /> <p>Go back</p>
            </Link>
            <div className='text-center'>
                <h1 className='text-3xl'>Confirm It's You!</h1>
                <div className='h-16 w-16 rounded-full overflow-hidden mx-auto my-4'>
                    <img src={user?.image_url || "/default.png"} referrerPolicy="no-referrer" alt="img" className='object-cover w-full h-full' />
                </div>

                <h3 className='text-lg font-light'>{user?.full_name}</h3>
                <p className='text-sm text-secondary-foreground mt-6'>
                    A 6-digit code has been sent to 
                    <span className='font-semibold'> {user?.email} </span>. Insert it below to unlock full access.
                </p>
            </div>

            <div className='mt-6 space-y-4 p-4'>
                <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={otpCode}
                    placeholder="123456"
                    autoFocus
                    // className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 
                    // text-center font-mono text-3xl font-bold tracking-[16px] text-slate-800
                    //  placeholder:text-slate-300 placeholder:tracking-[12px] transition-all
                    //   focus:border-primary focus:bg-white focus:outline-none focus:ring-4
                    //    focus:ring-primary/10"
                    className='p-3 border-b w-full text-xl tracking-[15px] text-center focus:outline-none focus:border-b-primary'
                    onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        setOtpCode(value);
                    }}
                />
                <Button
                    className='w-full p-3 rounded' 
                    onClick={validateOTP} 
                    disabled={otpCode.length !== 6}
                >
                    Confirm</Button>
                <Button 
                    variant={"ghost"} 
                    className='w-full p-3 rounded'
                    onClick={requestOTP}
                    disabled={cooldown > 0}
                >
                    {cooldown > 0 ? `Resend Code (${cooldown}s)` : "Resend Code"}
                </Button>
            </div>
        </section>
    )
}

export default OTPPage