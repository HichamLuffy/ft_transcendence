import Button from '@/components/common/Button'
import { useToast } from '@/providers/ToastProvider'
import { ArrowLeft, CircleSlash } from 'lucide-react'
import React, { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'





function PasswordPage() {
    const [searchParams] = useSearchParams()
    const [password, setPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const token = searchParams.get("token")
    const {showToast} = useToast()
    const navigate = useNavigate()


    const handleSubmit = async () => {
        try{
            setLoading(true)
            if (password.length < 6) throw new Error("password must be at least 6 characters long!")
            
            else if (password != newPassword)throw new Error("passwords don't match")
            
            const res = await fetch("/api/auth/reset-password", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body:JSON.stringify({password, token})
            })

            const json = await res.json()

            if (!res.ok){
                throw new Error(json.message || "Failed to change password, please try again")
            }
            showToast("password has been changed, You can use it to login", "success")
            navigate("/auth/login", {replace: true})
        }
        catch(err){
            showToast(err instanceof Error ? err.message : "Failed to change password", "error")
        }
        finally{
            setLoading(false)
            setPassword("")
            setNewPassword("")
        }
    }


    if (!token) {
        return (<Navigate to={"/home"} />)
    }

    return (
        <section className=' p-2 md:p-6 max-w-xl mx-auto'>
            <Link to={"/auth/login"} className='flex text-sm items-center text-secondary-foreground  
            w-fit py-1 px-2 bg-muted/30 border border-muted rounded mb-4 '>
                <ArrowLeft size={16} />  <p>Go back</p>
            </Link>
            <div className='text-center'>
                <h1 className='text-xl font-bold'>Set new password!</h1>
                <p className='text-sm text-secondary-foreground'>
                    Enter your new password bellow to recover your account
                </p>
            </div>
            <div className='space-y-2 mt-10 flex flex-col md:flex-row gap-2 justify-center'>
                <div className='flex flex-col gap-1.5 flex-1'>
                    <label htmlFor='password' className='text-sm font-medium text-foreground'>
                        New password <span className='text-destructive' aria-hidden='true'>*</span>
                    </label>
                    <input
                        id='password'
                        maxLength={72}
                        type='password'
                        name='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder='••••••••'
                        className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                    />
                </div>

                <div className='flex flex-col gap-1.5 flex-1'>
                    <label htmlFor='confirm-password' className='text-sm font-medium text-foreground'>
                        Confirm password <span className='text-destructive' aria-hidden='true'>*</span>
                    </label>
                    <input
                        id='confirm-password'
                        type='password'
                        name='confirm_password'
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        placeholder='••••••••'
                        className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                    />
                </div>

            </div>
            <div className='max-md:mt-4'>
                <Button className='w-full' disabled={loading} onClick={handleSubmit}>Change Password</Button>
            </div>
        </section>
    )
}

export default PasswordPage