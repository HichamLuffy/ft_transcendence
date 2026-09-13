import { useAuth } from '@/providers/AuthProvider'


function Home() {
    const {user} = useAuth()

  return (
    <div className='bg-background'>
       Welcome home {user?.full_name.split(" ")[0]}
    </div>
  )
}

export default Home