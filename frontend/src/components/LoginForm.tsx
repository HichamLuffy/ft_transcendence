import { Link, useLocation, Navigate, useNavigate } from 'react-router';
import Button from './common/Button'
import Card from './common/Card'
import { useState } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { CircleAlert } from 'lucide-react'
import { useToast } from '@/providers/ToastProvider';

function LoginForm() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    // const [err, setErr] = useState<string | null>(null)
    const {showToast} = useToast()

    const { loading: authLoading, login: handleLogin } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const from = (location.state as { from?: Location })?.from?.pathname || "/"



    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
       

        try {
            setLoading(true)
            await handleLogin(email, password)
            navigate(from, {replace: true})
        }
        catch (e) {
            showToast(e instanceof Error ? e.message : "Invalid email or password", "error")
            // setErr(e instanceof Error ? e.message : "Invalid email or password")
        }
        finally {
            setLoading(false)
        }
    }


    return (
        <Card className='w-full p-6 bg-transparent border-none'>
            <form onSubmit={handleSubmit}>
                <div className='text-center border-b border-border pb-4 mb-6 space-y-1'>
                    <h1 className='text-xl font-bold tracking-tight text-foreground'>Welcome Back!</h1>
                    <p className='text-muted-foreground text-sm'>Continue your journey with Waypoint</p>
                </div>

                {/* {err && (
                    <div
                        role="alert"
                        className="animate-shake flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                    >
                        <CircleAlert className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{err}</span>
                    </div>
                )} */}

                <div className='flex flex-col gap-4'>
                    <div className='flex flex-col gap-1.5'>
                        <label htmlFor='email' className='text-sm font-medium text-foreground'>
                            Your email <span className='text-destructive' aria-hidden='true'>*</span>
                        </label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            id='email'
                            type='email'
                            name='email'
                            required
                            placeholder='name@example.com'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex flex-col gap-1.5'>
                        <div className='flex items-center justify-between'>
                            <label htmlFor='password' className='text-sm font-medium text-foreground'>
                                Password <span className='text-destructive' aria-hidden='true'>*</span>
                            </label>
                            <Link
                                to='/'
                                className='text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            id='password'
                            type='password'
                            name='password'
                            required
                            placeholder='••••••••'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>
                </div>

                <div className='mt-6 space-y-4'>
                    <Button type='submit' className='w-full' disabled={loading}>
                        {loading ? "Signing in..." : "Sign in"}
                    </Button>

                    <p className='text-center text-sm text-muted-foreground'>
                        Don't have an account?{' '}
                        <Link
                            to='/auth/register'
                            className='font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                        >
                            Sign up
                        </Link>
                    </p>
                </div>
            </form>
        </Card>
    )
}

export default LoginForm