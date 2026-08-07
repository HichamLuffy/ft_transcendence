import Card from './common/Card'

function LoginForm() {
  return (
    <Card className='w-150'>
        <form>
            <div className='text-center border-b mb-10 p-2'>
                <h1 className='text-xl font-bold'>Welcome Back!</h1>
                <p className='text-primary-foreground text-sm'>Continue your journey with Waypoint</p>
            </div>

            <div className='flex flex-col gap-10'>
                <div className='flex flex-col'>
                <label htmlFor="email">Email Address</label>
                <input type="email" name='email' className='border p-1 rounded' 
                placeholder='name@example.com' />
            </div>

            <div className='flex flex-col'>
                <label htmlFor="email">Password</label>
                <input type="email" name='email' className='border p-1 rounded' 
                placeholder='name@example.com' />
            </div>
            </div>
            
        </form>
    </Card>
  )
}

export default LoginForm