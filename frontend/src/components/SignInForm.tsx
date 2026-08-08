import { Link } from 'react-router'
import Button from './common/Button'
import Card from './common/Card'
import Todo from './common/Todo'

function SignInForm() {
    return (
        <Card className='w-full max-w-md p-6'>
            <form onSubmit={(e) => e.preventDefault()}>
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
                            id='name'
                            type='name'
                            name='name'
                            required
                            placeholder='Ayoub Alahyane'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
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
                            type='password'
                            name='password'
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
                            type='confirm-password'
                            name='password'
                            required
                            placeholder='••••••••'
                            className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                    </div>

                    <div className='flex items-start gap-2.5 '>
                        <input
                            id='accept-terms'
                            type='checkbox'
                            name='accept-terms'
                            required
                            className='size-4 shrink-0 rounded border-input accent-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                        />
                        <label htmlFor='accept-terms' className='text-sm text-muted-foreground select-none leading-none cursor-pointer'>
                            I agree to the{' '}
                            <a
                                href='#'
                                className='font-medium text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                            >
                                privacy policy
                            </a>{' '}
                            and{' '}
                            <a
                                href='#'
                                className='font-medium text-primary underline 
                                underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                            >
                                terms of usage
                            </a>
                        </label>
                    </div>
                </div>

                <div className='mt-6 space-y-4'>
                    <Button type='submit' className='w-full'>
                        Sign in
                    </Button>

                    <p className='text-center text-sm text-muted-foreground'>
                        Already have an account?{' '}
                        <Link
                            to='/'
                            className='font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </form>
            <Todo what='update links and what so ever' />
        </Card>
    )
}

export default SignInForm