import Button from '@/components/common/Button'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { LogOut } from 'lucide-react'
import React from 'react'


function Home() {
    // const {user, logout} = useAuth()
    const {showToast} = useToast()
  return (
    <div className='bg-background'>
       we are home
       <div>
        <Button onClick={()=> showToast("Test toast", "success")}>Let's play</Button>
       </div>
    </div>
  )
}

export default Home