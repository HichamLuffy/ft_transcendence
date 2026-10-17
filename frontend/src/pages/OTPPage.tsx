import Button from '@/components/common/Button'
import { customFetch } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { ArrowLeft } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

function OTPPage() {
    const { user } = useAuth()
    const [otpCode, setOtpCode] = useState<string>()
    const { showToast } = useToast()
    const navigate = useNavigate()


   


    async function requestOTP() {
        try {
            const res = await customFetch("/users/me/otp/request", { method: 'POST' })

            if (!res.success) {
                throw new Error(res.message)
            }

            showToast("Check your email for a code")
            
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not finalize request","error")
        }
    }

    async function validateOTP() {
        try {
            const res = await customFetch("/users/me/otp/verify", { method: 'POST', body: JSON.stringify({ otp: otpCode }), headers: { 'Content-Type': 'application/json' } })

            if (!res.success) {
                throw new Error(res.message)
            }

            navigate("/home")

        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not finalize request", "error")
        }
    }
    useEffect(()=> {
        requestOTP()
        console.log("requested");
        
        
    }, [])

    return (
        <section className=' p-2 md:p-6 max-w-xl mx-auto'>
            <Link to={"/auth/login"} className='flex text-sm items-center text-secondary-foreground  
            w-fit py-1 px-2 bg-muted/30 border border-muted rounded mb-4 '>
                <ArrowLeft size={16} />  <p>Go back</p>
            </Link>
            <div className='text-center'>
                <h1 className='text-xl font-bold'>2 Steps Verification</h1>
                <p className='text-sm text-secondary-foreground'>
                    A 6-digit code has been sent to
                    <span className='font-mono bg-muted rounded-sm p-1'>{user?.email}</span>. Insert it bellow to unlock access.
                </p>
            </div>

            <div className='mt-6  space-y-4 p-4'>
                <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={otpCode || ""}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 
                    text-center font-mono text-3xl font-bold tracking-[16px] text-slate-800
                     placeholder:text-slate-300 placeholder:tracking-[12px] transition-all
                      focus:border-primary focus:bg-white focus:outline-none focus:ring-4
                       focus:ring-primary/10"
                    onChange={(e) => {

                        const value = e.target.value.replace(/\D/g, "");

                        setOtpCode(value)
                    }}
                />
                <Button
                    className='w-full p-3 rounded' onClick={validateOTP} disabled={otpCode?.length != 6}>Confirm</Button>
                <Button variant={"ghost"} className='w-full p-3 rounded'>Resend Code</Button>
            </div>

        </section>
    )
}

export default OTPPage