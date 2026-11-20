import  { useRef, useState } from 'react'
import Modal from './common/Modal'
import Button from './common/Button'
import { useToast } from '@/providers/ToastProvider'

function ForgotPassword() {
    const [open, setOpen] = useState(false)
    const [email, setEmail] = useState('')
    const { showToast } = useToast()
    const [loading, setLoading] = useState(false)
    const ref = useRef<HTMLInputElement>(null)

    const handleSubmit = async () => {
        
        if (loading) return;
        if (!ref.current?.checkValidity()) {
            ref.current?.style.border = "solid 1px red"
            return ;
        }
        setLoading(true)
        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: 'POST',
                body: JSON.stringify({ email }),
                headers: {
                    "Content-Type": "application/json"
                }
            })

            const json = await res.json()

            if (!res.ok) {
                throw new Error(json.message || "Request failed, please try again later!")
            }
            showToast(json.message || "Email was sent")
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Request failed, please try again later!", "error")
        }
        finally {
            setEmail("")
            setOpen(false)
            setLoading(false)
        }
    }


    return (
        <>
            <button
                type='button'
                onClick={() => setOpen(true)}
                className='text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
            >
                Forgot password?
            </button>
            <Modal title="Let's recover your password!" open={open} onClose={() => setOpen(false)}>
                <div className='space-y-4'>
                    <p className='text-sm text-muted-foreground'>
                        Enter your email address and we will send you instructions to reset your password.
                    </p>
                    <div className='space-y-2'>
                        <label htmlFor="reset-email" className='text-sm font-medium 
                        leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 block'>
                            Email
                        </label>
                        <input
                            ref={ref}
                            value={email}
                            onChange={(e) => setEmail(e.target.value.trim())}
                            type="email"
                            id='reset-email'
                            name='email'
                            className='flex  w-full rounded-sm border border-input bg-transparent px-3 py-3 
                            text-sm  placeholder:text-muted-foreground focus-visible:outline-none
                            focus-visible:ring-1 focus-visible:ring-ring'
                            placeholder='name@example.com'
                        />
                    </div>
                    <div className='flex justify-end gap-2 pt-2'>
                        <Button
                            variant='ghost'
                            type='button'
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={async () => await handleSubmit()}
                            disabled={loading || email.length === 0}
                        >
                            {loading ? 'Sending...' : 'Send Reset Instructions'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default ForgotPassword