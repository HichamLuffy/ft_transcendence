import { Link, useNavigate } from 'react-router'
import Button from './common/Button'
import Card from './common/Card'
import { useState } from 'react'
import { useToast } from '@/providers/ToastProvider'
import { useAuth } from '@/providers/AuthProvider'
import Loading from './common/Loading'


interface RegisterForm {
    full_name: string
    email: string
    password: string
    confirm_password: string
    terms : boolean
}

function RegisterForm() {
    const [form, setForm] = useState<RegisterForm>({
        full_name: "",
        email: "",
        password: "",
        confirm_password: "",
        terms: false
    })
    const [loading, setLoading] = useState(false)

    const {showToast} = useToast()

    const {register} = useAuth()

    const navigate = useNavigate()

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target
        setForm((prev) => ({...prev, [name]: value}))

    }


    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        try{
            setLoading(true)
            if (!form.terms) throw new Error("Please accept terms!")
            if (form.password.length < 6) throw new Error("Password must be at least 6 charachter long!")
            if (form.password != form.confirm_password) throw new Error("Passwords dont match!")
            
            await register(form.full_name, form.email, form.password)

            localStorage.setItem("need_onboarding", "true")

            navigate("/onboarding", {replace: true})

        }
        catch(err){
            
            showToast(err instanceof Error ? err.message : "Something went wrong", "error")
        }
        finally{
            setLoading(false)
        }
    }

    if (loading)
    {
        return (
            <Loading message='Creating account...' />
        )
    }

    return (
        <Card className='w-full  p-6 border-none bg-transparent'>
            <form onSubmit={handleSubmit}>
                <div className='text-center border-b border-border pb-4 mb-6 space-y-1'>
                    <h1 className='text-xl font-bold tracking-tight text-foreground'>Welcome to Waypoint!</h1>
                    <p className='text-muted-foreground text-sm'>Let's get you an account</p>
                </div>

                <div className='flex flex-col gap-4'>

                    <div className='flex flex-col gap-1.5'>
                        <label htmlFor='name' className='text-sm font-medium text-foreground'>
                            Full name <span className='text-destructive' aria-hidden='true'>*</span>
                        </label>
                        <input
                            minLength={2}
                            id='name'
                            type='name'
                            name='full_name'
                            maxLength={32}
                            value={form.full_name}
                            onChange={handleChange}
                            required
                            placeholder='Ayoub Alahyane'
                            className='w-full rounded  border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex flex-col gap-1.5'>
                        <label htmlFor='email' className='text-sm font-medium text-foreground'>
                            Email <span className='text-destructive' aria-hidden='true'>*</span>
                        </label>
                        <input
                            id='email'
                            type='email'
                            name='email'
                            value={form.email}
                            onChange={handleChange}
                            maxLength={250}
                            required
                            placeholder='name@example.com'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex flex-col gap-1.5'>
                        <label htmlFor='password' className='text-sm font-medium text-foreground'>
                            Password <span className='text-destructive' aria-hidden='true'>*</span>
                        </label>
                        <input
                            id='password'
                            maxLength={72}
                            minLength={6}
                            type='password'
                            name='password'
                            value={form.password}
                            onChange={handleChange}
                            required
                            placeholder='••••••••'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex flex-col gap-1.5'>
                        <label htmlFor='confirm-password' className='text-sm font-medium text-foreground'>
                            Confirm password <span className='text-destructive' aria-hidden='true'>*</span>
                        </label>
                        <input
                            id='confirm-password'
                            type='password'
                            name='confirm_password'
                            value={form.confirm_password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            maxLength={72}
                            placeholder='••••••••'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex items-start gap-2.5 '>
                        <input
                            id='accept-terms'
                            type='checkbox'
                            name='terms'
                            checked={form.terms}
                            onChange={(e) => {
                                setForm((prev) => ({...prev, ["terms"]: e.target.checked}))
                            }}
                            
                            className='size-4 shrink-0 rounded border-input accent-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                        <label htmlFor='accept-terms' className='text-sm text-muted-foreground select-none leading-none cursor-pointer'>
                            I agree to the{' '}
                            <Link
                                to='/legals/privacy-policy'
                                className='font-medium text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                            >
                                privacy policy
                            </Link>{' '}
                            and{' '}
                            <Link
                                to="/legals/terms-of-usage"
                                className='font-medium text-primary underline 
                                underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                            >
                                terms of usage
                            </Link>
                        </label>
                    </div>
                </div>

                <div className='mt-6 space-y-4'>
                    <Button  type='submit' className='w-full' disabled={form.confirm_password != form.password}>
                        Sign up
                    </Button>

                    <p className='text-center text-sm text-muted-foreground'>
                        Already have an account?{' '}
                        <Link
                            to='/auth/login'
                            className='font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </form>
        </Card>
    )
}

export default RegisterForm