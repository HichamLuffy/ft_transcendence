import Button from '@/components/common/Button'
import { GoogleAuthButton } from '@/components/GoogleAuthButton'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { LogOut } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router'


function Home() {
    const {user} = useAuth()
    const {showToast} = useToast()
  return (
    <div className='bg-background'>
       we are home
       <div>
        <Button onClick={()=> showToast("Test toast", "success")}>Let's play</Button>
       </div>
       <div>
        <Link to={`/profile/${user?.user_id}`} 
        className='p-3 bg-secondary/10 border block w-fit mt-10 font-bold'>
          Go to my profile
        </Link>

        <div>
          you can try to edit your profile like adding image <Link to={"/onboarding"} className='text-primary'>here</Link>
        </div>
       </div>

       dd

       <GoogleAuthButton />
    </div>
  )
}

export default Home